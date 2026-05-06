using System.Text;
using System.Runtime.CompilerServices;
using AuraAIBot.Core.Models;
using AuraAIBot.Data.Repositories;
using Google.GenAI;
using Google.GenAI.Types;

namespace AuraAIBot.Services.Chat
{
    public interface IChatService
    {
        Task<Message> SendMessageAsync(
            int conversationId,
            string content,
            string messageType = "text",
            string? imageUrl = null,
            string? audioUrl = null,
            CancellationToken cancellationToken = default);

        IAsyncEnumerable<string> SendMessageStreamingAsync(
            int conversationId,
            string content,
            string messageType = "text",
            string? imageUrl = null,
            string? audioUrl = null,
            CancellationToken cancellationToken = default);

        Task<List<Message>> GetConversationHistoryAsync(int conversationId);
        Task<Conversation?> GetConversationAsync(int conversationId);
    }

    public class ChatService : IChatService
    {
        private readonly IConversationRepository _conversationRepository;
        private readonly IMessageRepository _messageRepository;
        private readonly Client _geminiClient;
        private readonly ITokenService _tokenService;
        private readonly Microsoft.Extensions.Configuration.IConfiguration _configuration;

        public ChatService(
            IConversationRepository conversationRepository,
            IMessageRepository messageRepository,
            Client geminiClient,
            ITokenService tokenService,
            Microsoft.Extensions.Configuration.IConfiguration configuration)
        {
            _conversationRepository = conversationRepository;
            _messageRepository = messageRepository;
            _geminiClient = geminiClient;
            _tokenService = tokenService;
            _configuration = configuration;
        }

        // ================= STREAM ENTRY =================

        public IAsyncEnumerable<string> SendMessageStreamingAsync(
            int conversationId,
            string content,
            string messageType = "text",
            string? imageUrl = null,
            string? audioUrl = null,
            CancellationToken cancellationToken = default)
        {
            Console.WriteLine("📡 Streaming started");
            return StreamResponse(conversationId, content, messageType, imageUrl, cancellationToken);
        }

        // ================= STREAM CORE =================

        private async IAsyncEnumerable<string> StreamResponse(
            int conversationId,
            string content,
            string messageType,
            string? imageUrl,
            [EnumeratorCancellation] CancellationToken cancellationToken)
        {
            Console.WriteLine("🔍 Fetching conversation...");

            var conversation = await _conversationRepository.GetConversationWithMessagesAsync(conversationId);

            if (conversation == null)
            {
                Console.WriteLine("❌ Conversation NULL");
                yield break;
            }

            Console.WriteLine("✅ Conversation loaded");

            var fullResponse = new StringBuilder();

            // ---------- Save User Message ----------
            try
            {
                Console.WriteLine("💾 Saving user message...");

                await _messageRepository.CreateMessageAsync(new Message
                {
                    ConversationId = conversationId,
                    Role = "user",
                    Content = content,
                    MessageType = messageType,
                    ImageUrl = imageUrl,
                    TokenCount = _tokenService.CountTokens(content),
                    CreatedAt = DateTime.UtcNow
                });

                Console.WriteLine("✅ User message saved");
            }
            catch (Exception ex)
            {
                Console.WriteLine("❌ Error saving user message:");
                Console.WriteLine(ex.ToString());
                yield break;
            }

            // ---------- Build History ----------
            var history = new List<Content>();

            foreach (var msg in conversation.Messages)
            {
                history.Add(new Content
                {
                    Role = msg.Role == "user" ? "user" : "model",
                    Parts = new List<Part> { new Part { Text = msg.Content } }
                });
            }

            history.Add(new Content
            {
                Role = "user",
                Parts = new List<Part> { new Part { Text = content } }
            });


            Console.WriteLine("🤖 Calling Gemini...");

            IAsyncEnumerable<GenerateContentResponse>? stream = null;

            // ---------- Initialize Gemini ----------
            try
            {
                var modelName = _configuration["Gemini:Model"] ?? "gemini-2.5-flash";
                stream = _geminiClient.Models.GenerateContentStreamAsync(
                    model: modelName,
                    contents: history,
                    config: new GenerateContentConfig
                    {
                        SystemInstruction = new Content
                        {
                            Parts = new List<Part> { new Part { Text = conversation.SystemPrompt } }
                        }
                    }
                );
            }
            catch (Exception ex)
            {
                Console.WriteLine("❌ Gemini init error:");
                Console.WriteLine(ex.ToString());
                yield break;
            }

            // ---------- Stream Response ----------
            await foreach (var res in stream.WithCancellation(cancellationToken))
            {
                string text = "";

                try
                {
                    text = res.Text;
                }
                catch (Exception ex)
                {
                    Console.WriteLine("❌ Error reading chunk:");
                    Console.WriteLine(ex.ToString());
                    continue;
                }

                if (!string.IsNullOrWhiteSpace(text))
                {
                    Console.WriteLine("📨 Chunk: " + text);

                    fullResponse.Append(text);
                    yield return text;
                }
            }

            Console.WriteLine("✅ Gemini completed");

            // ---------- Save Assistant Message ----------
            try
            {
                await _messageRepository.CreateMessageAsync(new Message
                {
                    ConversationId = conversationId,
                    Role = "assistant",
                    Content = fullResponse.ToString(),
                    MessageType = "text",
                    TokenCount = _tokenService.CountTokens(fullResponse.ToString()),
                    CreatedAt = DateTime.UtcNow
                });

                conversation.MessageCount += 2;
                conversation.UpdatedAt = DateTime.UtcNow;

                await _conversationRepository.UpdateConversationAsync(conversation);

                Console.WriteLine("💾 Assistant message saved");
            }
            catch (Exception ex)
            {
                Console.WriteLine("❌ Error saving assistant message:");
                Console.WriteLine(ex.ToString());
            }
        }

        // ================= NORMAL MESSAGE =================

        public async Task<Message> SendMessageAsync(
            int conversationId,
            string content,
            string messageType = "text",
            string? imageUrl = null,
            string? audioUrl = null,
            CancellationToken cancellationToken = default)
        {
            var conversation = await _conversationRepository.GetConversationWithMessagesAsync(conversationId);
            if (conversation == null)
                throw new InvalidOperationException("Conversation not found");

            var history = new List<Content>();

            foreach (var msg in conversation.Messages)
            {
                history.Add(new Content
                {
                    Role = msg.Role == "user" ? "user" : "model",
                    Parts = new List<Part> { new Part { Text = msg.Content } }
                });
            }

            history.Add(new Content
            {
                Role = "user",
                Parts = new List<Part> { new Part { Text = content } }
            });

            var modelName = _configuration["Gemini:Model"] ?? "gemini-1.5-flash";
            var response = await _geminiClient.Models.GenerateContentAsync(
                model: modelName,
                contents: history,
                config: new GenerateContentConfig
                {
                    SystemInstruction = new Content
                    {
                        Parts = new List<Part> { new Part { Text = conversation.SystemPrompt } }
                    }
                }
            );

            var text = response.Text ?? "No response";

            var assistantMessage = new Message
            {
                ConversationId = conversationId,
                Role = "assistant",
                Content = text,
                CreatedAt = DateTime.UtcNow
            };

            await _messageRepository.CreateMessageAsync(assistantMessage);

            return assistantMessage;
        }

        // ================= OTHER METHODS =================

        public async Task<List<Message>> GetConversationHistoryAsync(int conversationId)
        {
            return await _messageRepository.GetConversationMessagesAsync(conversationId);
        }

        public async Task<Conversation?> GetConversationAsync(int conversationId)
        {
            return await _conversationRepository.GetConversationWithMessagesAsync(conversationId);
        }
    }
}