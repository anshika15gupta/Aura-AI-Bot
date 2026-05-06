namespace AuraAIBot.Core.Models
{
    public class Message
    {
        public int Id { get; set; }
        public int ConversationId { get; set; }
        public string Role { get; set; } = "user"; // "user" or "assistant"
        public string Content { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public int TokenCount { get; set; }
        public string? EmbeddingId { get; set; }
        
        // New fields for multimedia support
        public string MessageType { get; set; } = "text"; // "text", "image", "voice"
        public string? ImageUrl { get; set; } // Base64 encoded image
        public string? AudioUrl { get; set; } // Base64 encoded audio

        public virtual Conversation? Conversation { get; set; }
    }
}
