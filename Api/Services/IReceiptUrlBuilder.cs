namespace Api.Services;

public interface IReceiptUrlBuilder
{
    string Build(string paymentReference);
}
