using AuraAIBot.Core.Models;
using AuraAIBot.Data;
using AuraAIBot.Data.Repositories;

namespace AuraAIBot.Services.Auth
{
    public interface IUserService
    {
        Task<User?> AuthenticateAsync(string username, string password);
        Task<User> RegisterAsync(string username, string email, string password, string displayName);
        Task<User?> GetUserByIdAsync(int id);
        Task<User?> GetUserByUsernameAsync(string username);
        Task UpdateLastLoginAsync(int userId);
    }

    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;
        private readonly IAuthService _authService;

        public UserService(IUserRepository userRepository, IAuthService authService)
        {
            _userRepository = userRepository;
            _authService = authService;
        }

        public async Task<User?> AuthenticateAsync(string username, string password)
        {
            var user = await _userRepository.GetUserByUsernameAsync(username);
            if (user == null || !_authService.VerifyPassword(password, user.PasswordHash))
                return null;

            return user;
        }

        public async Task<User> RegisterAsync(string username, string email, string password, string displayName)
        {
            if (await _userRepository.GetUserByUsernameAsync(username) != null)
                throw new InvalidOperationException("Username already exists");

            if (await _userRepository.GetUserByEmailAsync(email) != null)
                throw new InvalidOperationException("Email already exists");

            var user = new User
            {
                Username = username,
                Email = email,
                DisplayName = displayName,
                PasswordHash = _authService.HashPassword(password),
                CreatedAt = DateTime.UtcNow,
                IsActive = true
            };

            return await _userRepository.CreateUserAsync(user);
        }

        public async Task<User?> GetUserByIdAsync(int id)
        {
            return await _userRepository.GetUserByIdAsync(id);
        }

        public async Task<User?> GetUserByUsernameAsync(string username)
        {
            return await _userRepository.GetUserByUsernameAsync(username);
        }

        public async Task UpdateLastLoginAsync(int userId)
        {
            var user = await _userRepository.GetUserByIdAsync(userId);
            if (user != null)
            {
                user.LastLoginAt = DateTime.UtcNow;
                await _userRepository.UpdateUserAsync(user);
            }
        }
    }
}
