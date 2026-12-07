using BilgiPlatformu.Api.Dtos;

namespace BilgiPlatformu.Api.Services;

public interface ISecenekService
{
    Task<AdminSeceneklerDto> GetirAsync();
}