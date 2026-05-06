namespace AuraAIBot.Core.Models
{
    public class Conversation
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public string Title { get; set; } = "New Conversation";
        public string SystemPrompt { get; set; } = "You are a helpful AI assistant.";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
        public int MessageCount { get; set; }
        public string ConversationContext { get; set; } = string.Empty;

        public virtual User? User { get; set; }
        public virtual List<Message> Messages { get; set; } = new();
        public virtual List<VectorEmbedding> VectorEmbeddings { get; set; } = new();
    }
}
