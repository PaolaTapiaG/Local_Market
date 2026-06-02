namespace Api.Tests;

internal static class HttpResponseAssertions
{
    public static async Task ShouldBeSuccessAsync(this HttpResponseMessage response)
    {
        if (!response.IsSuccessStatusCode)
        {
            var body = await response.Content.ReadAsStringAsync();
            Assert.Fail($"Respuesta HTTP {(int)response.StatusCode}: {body}");
        }
    }
}
