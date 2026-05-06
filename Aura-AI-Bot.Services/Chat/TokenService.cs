using SharpToken;

namespace AuraAIBot.Services.Chat
{
    public interface ITokenService
    {
        int CountTokens(string text);
        int EstimateTokens(List<string> texts);
    }

    public class TokenService : ITokenService
    {
        private readonly GptEncoding _encoding;

        public TokenService()
        {
            _encoding = GptEncoding.GetEncodingForModel("gpt-4");
        }

        public int CountTokens(string text)
        {
            if (string.IsNullOrEmpty(text))
                return 0;

            try
            {
                var tokens = _encoding.Encode(text);
                return tokens.Count;
            }
            catch
            {
                // Fallback to approximate counting (roughly 1 token per 4 characters)
                return (int)Math.Ceiling(text.Length / 4.0);
            }
        }

        public int EstimateTokens(List<string> texts)
        {
            return texts.Sum(CountTokens);
        }
    }
}
