namespace AuraAIBot.Core.Models
{
    public class VectorEmbedding
    {
        public int Id { get; set; }
        public int ConversationId { get; set; }
        public string TextContent { get; set; } = string.Empty;
        public string EmbeddingVector { get; set; } = string.Empty; // JSON serialized vector
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public int MessageId { get; set; }

        public virtual Conversation? Conversation { get; set; }
    }
}
