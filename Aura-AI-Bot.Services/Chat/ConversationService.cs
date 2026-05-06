using AuraAIBot.Core.Models;
using AuraAIBot.Data;
using AuraAIBot.Data.Repositories;

namespace AuraAIBot.Services.Chat
{
    public interface IConversationService
    {
        Task<Conversation> CreateConversationAsync(int userId, string title, string systemPrompt);
        Task<List<Conversation>> GetUserConversationsAsync(int userId);
        Task<Conversation?> GetConversationAsync(int conversationId);
        Task<Conversation> UpdateConversationAsync(int conversationId, string title, string systemPrompt);
        Task DeleteConversationAsync(int conversationId);
        Task<int> ClearConversationHistoryAsync(int conversationId);
    }

    public class ConversationService : IConversationService
    {
        private readonly IConversationRepository _conversationRepository;
        private readonly IMessageRepository _messageRepository;

        public ConversationService(IConversationRepository conversationRepository, IMessageRepository messageRepository)
        {
            _conversationRepository = conversationRepository;
            _messageRepository = messageRepository;
        }

        public async Task<Conversation> CreateConversationAsync(int userId, string title, string systemPrompt)
        {
            var conversation = new Conversation
            {
                UserId = userId,
                Title = title,
                SystemPrompt = systemPrompt,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow,
                MessageCount = 0
            };

            return await _conversationRepository.CreateConversationAsync(conversation);
        }

        public async Task<List<Conversation>> GetUserConversationsAsync(int userId)
        {
            return await _conversationRepository.GetUserConversationsAsync(userId);
        }

        public async Task<Conversation?> GetConversationAsync(int conversationId)
        {
            return await _conversationRepository.GetConversationWithMessagesAsync(conversationId);
        }

        public async Task<Conversation> UpdateConversationAsync(int conversationId, string title, string systemPrompt)
        {
            var conversation = await _conversationRepository.GetConversationByIdAsync(conversationId);
            if (conversation == null)
                throw new InvalidOperationException("Conversation not found");

            conversation.Title = title;
            conversation.SystemPrompt = systemPrompt;
            conversation.UpdatedAt = DateTime.UtcNow;

            return await _conversationRepository.UpdateConversationAsync(conversation);
        }

        public async Task DeleteConversationAsync(int conversationId)
        {
            await _conversationRepository.DeleteConversationAsync(conversationId);
        }

        public async Task<int> ClearConversationHistoryAsync(int conversationId)
        {
            var messages = await _messageRepository.GetConversationMessagesAsync(conversationId);
            int deletedCount = 0;

            foreach (var message in messages)
            {
                await _messageRepository.DeleteMessageAsync(message.Id);
                deletedCount++;
            }

            var conversation = await _conversationRepository.GetConversationByIdAsync(conversationId);
            if (conversation != null)
            {
                conversation.MessageCount = 0;
                conversation.UpdatedAt = DateTime.UtcNow;
                await _conversationRepository.UpdateConversationAsync(conversation);
            }

            return deletedCount;
        }
    }
}
