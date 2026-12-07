using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface IAuthService
{
    Task<GirisYanitiDto?> GirisAsync(GirisIstegiDto istek);
}