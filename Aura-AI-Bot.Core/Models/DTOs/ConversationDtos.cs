namespace AuraAIBot.Core.Models.DTOs
{
    public class CreateConversationRequest
    {
        public string Title { get; set; } = "New Conversation";
        public string SystemPrompt { get; set; } = "You are a helpful AI assistant.";
    }

    public class ConversationResponse
    {
        public int Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string SystemPrompt { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public int MessageCount { get; set; }
        public List<MessageResponse> Messages { get; set; } = new();
    }

    public class MessageRequest
    {
        public string Content { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty; // User requirement
        public string MessageType { get; set; } = "text"; // "text", "image", "voice"
        public string? ImageUrl { get; set; } // Base64 image
        public string? AudioUrl { get; set; } // Base64 audio
    }

    public class MessageResponse
    {
        public int Id { get; set; }
        public string Role { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string Reply { get; set; } = string.Empty; // User requirement
        public DateTime CreatedAt { get; set; }
        public int TokenCount { get; set; }
        public string MessageType { get; set; } = "text";
        public string? ImageUrl { get; set; }
        public string? AudioUrl { get; set; }
    }

    public class StreamingMessageResponse
    {
        public string Role { get; set; } = "assistant";
        public string Content { get; set; } = string.Empty;
        public string Reply { get; set; } = string.Empty; // User requirement
        public bool IsComplete { get; set; }
        public int TotalTokens { get; set; }
    }
}
