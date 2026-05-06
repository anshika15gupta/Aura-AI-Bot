using System.Security.Claims;
using AuraAIBot.Core.Models;
using AuraAIBot.Core.Models.DTOs;
using AuraAIBot.Services.Chat;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace AuraAIBot.Api.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class ConversationController : ControllerBase
    {
        private readonly IConversationService _conversationService;
        private readonly IChatService _chatService;
        private readonly IVectorSearchService _vectorSearchService;

        public ConversationController(
            IConversationService conversationService,
            IChatService chatService,
            IVectorSearchService vectorSearchService)
        {
            _conversationService = conversationService;
            _chatService = chatService;
            _vectorSearchService = vectorSearchService;
        }

        private int GetUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var userId) ? userId : -1;
        }

        [HttpPost]
        public async Task<ActionResult<ConversationResponse>> CreateConversation([FromBody] CreateConversationRequest request)
        {
            var userId = GetUserId();
            if (userId == -1)
                return Unauthorized();

            var conversation = await _conversationService.CreateConversationAsync(userId, request.Title, request.SystemPrompt);
            return Ok(MapToResponse(conversation));
        }

        [HttpGet]
        public async Task<ActionResult<List<ConversationResponse>>> GetConversations()
        {
            var userId = GetUserId();
            if (userId == -1)
                return Unauthorized();

            var conversations = await _conversationService.GetUserConversationsAsync(userId);
            return Ok(conversations.Select(MapToResponse).ToList());
        }

        [HttpGet("{id}")]
        public async Task<ActionResult<ConversationResponse>> GetConversation(int id)
        {
            var conversation = await _conversationService.GetConversationAsync(id);
            if (conversation == null)
                return NotFound();

            var userId = GetUserId();
            if (conversation.UserId != userId)
                return Forbid();

            return Ok(MapToResponse(conversation));
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<ConversationResponse>> UpdateConversation(int id, [FromBody] CreateConversationRequest request)
        {
            var conversation = await _conversationService.GetConversationAsync(id);
            if (conversation == null)
                return NotFound();

            var userId = GetUserId();
            if (conversation.UserId != userId)
                return Forbid();

            var updated = await _conversationService.UpdateConversationAsync(id, request.Title, request.SystemPrompt);
            return Ok(MapToResponse(updated));
        }

        [HttpDelete("{id}")]
        public async Task<ActionResult> DeleteConversation(int id)
        {
            var conversation = await _conversationService.GetConversationAsync(id);
            if (conversation == null)
                return NotFound();

            var userId = GetUserId();
            if (conversation.UserId != userId)
                return Forbid();

            await _conversationService.DeleteConversationAsync(id);
            return NoContent();
        }

        [HttpDelete("{id}/history")]
        public async Task<ActionResult> ClearHistory(int id)
        {
            var conversation = await _conversationService.GetConversationAsync(id);
            if (conversation == null)
                return NotFound();

            var userId = GetUserId();
            if (conversation.UserId != userId)
                return Forbid();

            var deletedCount = await _conversationService.ClearConversationHistoryAsync(id);
            return Ok(new { deletedCount });
        }

        [HttpGet("{id}/search")]
        public async Task<ActionResult<List<MessageResponse>>> SearchMessages(int id, [FromQuery] string query)
        {
            var conversation = await _conversationService.GetConversationAsync(id);
            if (conversation == null)
                return NotFound();

            var userId = GetUserId();
            if (conversation.UserId != userId)
                return Forbid();

            var messages = await _vectorSearchService.SearchSimilarMessagesAsync(id, query);
            return Ok(messages.Select(m => new MessageResponse
            {
                Id = m.Id,
                Role = m.Role,
                Content = m.Content,
                CreatedAt = m.CreatedAt,
                TokenCount = m.TokenCount
            }).ToList());
        }

        private ConversationResponse MapToResponse(Conversation conversation)
        {
            return new ConversationResponse
            {
                Id = conversation.Id,
                Title = conversation.Title,
                SystemPrompt = conversation.SystemPrompt,
                CreatedAt = conversation.CreatedAt,
                UpdatedAt = conversation.UpdatedAt,
                MessageCount = conversation.MessageCount,
                Messages = conversation.Messages?.Select(m => new MessageResponse
                {
                    Id = m.Id,
                    Role = m.Role,
                    Content = m.Content,
                    CreatedAt = m.CreatedAt,
                    TokenCount = m.TokenCount
                }).ToList() ?? new()
            };
        }
    }
}
