using System.Security.Claims;
using AuraAIBot.Core.Models.DTOs;
using AuraAIBot.Services.Chat;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuraAIBot.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ChatController : ControllerBase
    {
        private readonly IChatService _chatService;
        private readonly IConversationService _conversationService;

        public ChatController(IChatService chatService, IConversationService conversationService)
        {
            _chatService = chatService;
            _conversationService = conversationService;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var userId) ? userId : -1;
        }

        [HttpPost("{conversationId}/message")]
        public async Task<ActionResult<MessageResponse>> SendMessage(int conversationId, [FromBody] MessageRequest request, CancellationToken cancellationToken)
        {
            var userId = GetUserId();
            if (userId == -1)
                return Unauthorized();

            var conversation = await _conversationService.GetConversationAsync(conversationId);
            if (conversation == null)
                return NotFound();

            if (conversation.UserId != userId)
                return Forbid();

            var content = string.IsNullOrWhiteSpace(request.Message) ? request.Content : request.Message;
            if (string.IsNullOrWhiteSpace(content))
                return BadRequest("Message content cannot be empty.");

            var message = await _chatService.SendMessageAsync(conversationId, content, request.MessageType, request.ImageUrl, request.AudioUrl, cancellationToken);
            return Ok(new MessageResponse
            {
                Id = message.Id,
                Role = message.Role,
                Content = message.Content,
                Reply = message.Content, // Set Reply for user requirement
                CreatedAt = message.CreatedAt,
                TokenCount = message.TokenCount
            });
        }

[HttpPost("{conversationId}/message-stream")]
public async Task SendMessageStreaming(
    int conversationId,
    [FromBody] MessageRequest request,
    CancellationToken cancellationToken)
{
    try
    {
        Console.WriteLine("🔥 Request started");

        if (request == null)
        {
            Console.WriteLine("❌ Request is NULL");
            Response.StatusCode = 400;
            return;
        }

        var userId = GetUserId();
        Console.WriteLine($"👤 UserId: {userId}");

        if (userId == -1)
        {
            Console.WriteLine("❌ Unauthorized");
            Response.StatusCode = 401;
            return;
        }

        var conversation = await _conversationService.GetConversationAsync(conversationId);
        Console.WriteLine($"💬 Conversation: {(conversation == null ? "NULL" : "FOUND")}");

        if (conversation == null)
        {
            Response.StatusCode = 404;
            return;
        }

        if (conversation.UserId != userId)
        {
            Console.WriteLine("❌ Forbidden");
            Response.StatusCode = 403;
            return;
        }

        var content = string.IsNullOrWhiteSpace(request.Message)
            ? request.Content
            : request.Message;

        Console.WriteLine($"📩 Content: {content}");

        if (string.IsNullOrWhiteSpace(content))
        {
            Console.WriteLine("❌ Empty content");
            Response.StatusCode = 400;
            return;
        }

        // ✅ SSE headers
        Response.ContentType = "text/event-stream";
        Response.Headers.Append("Cache-Control", "no-cache");
        Response.Headers.Append("Connection", "keep-alive");

        Console.WriteLine("🚀 Starting stream...");

        var stream = _chatService.SendMessageStreamingAsync(
            conversationId,
            content,
            request.MessageType,
            request.ImageUrl,
            request.AudioUrl,
            cancellationToken);

        if (stream == null)
        {
            Console.WriteLine("❌ Stream is NULL");
            Response.StatusCode = 500;
            return;
        }

        await foreach (var chunk in stream.WithCancellation(cancellationToken))
        {
            Console.WriteLine($"🧩 Chunk: {chunk}");

            var json = System.Text.Json.JsonSerializer.Serialize(new
            {
                content = chunk
            });

            await Response.WriteAsync($"data: {json}\n\n", cancellationToken);
            await Response.Body.FlushAsync(cancellationToken);
        }

        Console.WriteLine("✅ Stream completed");
    }
    catch (Exception ex)
    {
        Console.WriteLine("❌ CONTROLLER ERROR:");
        Console.WriteLine(ex.ToString());

        Response.StatusCode = 500;

        await Response.WriteAsync($"data: ERROR: {ex.Message}\n\n");
    }
}

        [HttpGet("{conversationId}/history")]
        public async Task<ActionResult<List<MessageResponse>>> GetHistory(int conversationId)
        {
            var userId = GetUserId();
            if (userId == -1)
                return Unauthorized();

            var conversation = await _conversationService.GetConversationAsync(conversationId);
            if (conversation == null)
                return NotFound();

            if (conversation.UserId != userId)
                return Forbid();

            var messages = await _chatService.GetConversationHistoryAsync(conversationId);
            return Ok(messages.Select(m => new MessageResponse
            {
                Id = m.Id,
                Role = m.Role,
                Content = m.Content,
                CreatedAt = m.CreatedAt,
                TokenCount = m.TokenCount
            }).ToList());
        }
    }
}
