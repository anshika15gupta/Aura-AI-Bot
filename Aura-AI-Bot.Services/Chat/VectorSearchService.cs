using System.Text.Json;
using AuraAIBot.Core.Models;
using AuraAIBot.Data;
using AuraAIBot.Data.Repositories;

namespace AuraAIBot.Services.Chat
{
    public interface IVectorSearchService
    {
        Task<List<Message>> SearchSimilarMessagesAsync(int conversationId, string query, int topK = 5);
        Task IndexMessageAsync(Message message, string embedding);
    }

    public class VectorSearchService : IVectorSearchService
    {
        private readonly ChatDbContext _context;
        private readonly IConversationRepository _conversationRepository;

        public VectorSearchService(ChatDbContext context, IConversationRepository conversationRepository)
        {
            _context = context;
            _conversationRepository = conversationRepository;
        }

        public async Task<List<Message>> SearchSimilarMessagesAsync(int conversationId, string query, int topK = 5)
        {
            // In a production app, you'd use a proper vector database like Pinecone, Weaviate, or Milvus
            // For local development, we're using simple keyword/semantic search
            var conversation = await _conversationRepository.GetConversationWithMessagesAsync(conversationId);
            if (conversation == null)
                return new();

            var relevantMessages = conversation.Messages
                .Where(m => m.Role == "assistant" && ContainsRelevantKeywords(m.Content, query))
                .OrderByDescending(m => m.CreatedAt)
                .Take(topK)
                .ToList();

            return relevantMessages;
        }

        public async Task IndexMessageAsync(Message message, string embedding)
        {
            var vectorEmbedding = new VectorEmbedding
            {
                ConversationId = message.ConversationId,
                MessageId = message.Id,
                TextContent = message.Content,
                EmbeddingVector = embedding,
                CreatedAt = DateTime.UtcNow
            };

            _context.VectorEmbeddings.Add(vectorEmbedding);
            await _context.SaveChangesAsync();
        }

        private bool ContainsRelevantKeywords(string text, string query)
        {
            var queryWords = query.Split(' ', StringSplitOptions.RemoveEmptyEntries);
            return queryWords.Any(word => text.Contains(word, StringComparison.OrdinalIgnoreCase));
        }
    }
}
