using System.Net;
using Dominio.Entities;

namespace Api.Services;

public enum PaymentDocumentKind
{
    Receipt,
    Invoice
}

public interface IPaymentDocumentRenderer
{
    string Render(PaymentTransaction transaction, PaymentDocumentKind kind);
}

public sealed class PaymentDocumentRenderer : IPaymentDocumentRenderer
{
    public string Render(PaymentTransaction transaction, PaymentDocumentKind kind)
    {
        var title = kind == PaymentDocumentKind.Invoice ? "Factura local" : "Comprobante de pago local";
        var subtitle = kind == PaymentDocumentKind.Invoice
            ? "Documento fiscal simulado para Mercado Local Tarija."
            : "Comprobante registrado desde PostgreSQL para el marketplace local de Tarija.";

        return $$"""
        <!doctype html>
        <html lang="es">
        <head>
            <meta charset="utf-8">
            <meta name="viewport" content="width=device-width, initial-scale=1">
            <title>{{Encode(title)}} {{Encode(transaction.PaymentReference)}}</title>
            <style>
                body { margin: 0; font-family: Segoe UI, Arial, sans-serif; background: #f4f7f4; color: #17212f; }
                main { max-width: 760px; margin: 36px auto; background: white; border: 1px solid #d8e1dc; border-radius: 12px; padding: 28px; box-shadow: 0 18px 40px rgba(23, 33, 47, .08); }
                h1 { margin: 0 0 8px; font-size: 30px; }
                .muted { color: #5f6f7b; margin: 0 0 24px; }
                .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
                .line { border-bottom: 1px solid #edf1ef; padding: 12px 0; }
                .line span { display: block; color: #5f6f7b; font-size: 14px; }
                .line strong { display: block; margin-top: 4px; }
                .qr { display: block; width: 240px; max-width: 100%; margin: 24px auto 10px; border: 1px solid #d8e1dc; border-radius: 8px; padding: 10px; }
                .status { display: inline-block; background: #e7f6ef; color: #0f766e; border-radius: 999px; padding: 8px 12px; font-weight: 700; }
                button { margin-top: 18px; border: 0; border-radius: 8px; padding: 12px 16px; background: #0f766e; color: white; font: inherit; cursor: pointer; }
                @media (max-width: 680px) { main { margin: 0; border-radius: 0; } .grid { grid-template-columns: 1fr; } }
            </style>
        </head>
        <body>
            <main>
                <h1>{{Encode(title)}}</h1>
                <p class="muted">{{Encode(subtitle)}}</p>
                <span class="status">{{Encode(transaction.Status)}}</span>
                {{BuildQrImage(transaction.QrUrl)}}
                <section class="grid">
                    {{BuildLine("Referencia", transaction.PaymentReference)}}
                    {{BuildLine("Proveedor", transaction.ProviderName)}}
                    {{BuildLine("Modalidad", transaction.DeliveryAmount <= 0 ? "Recojo por cliente" : "Entrega a domicilio")}}
                    {{BuildLine("Cliente", transaction.CustomerName)}}
                    {{BuildLine("Email", transaction.CustomerEmail)}}
                    {{BuildLine("Producto", transaction.ProductName)}}
                    {{BuildLine("Artesana / vendedor", transaction.VendorName)}}
                    {{BuildLine("Direccion", transaction.CustomerAddress)}}
                    {{BuildLine("Total", $"{transaction.TotalAmount:0.00} {transaction.Currency}")}}
                    {{BuildLine("Creado", $"{transaction.CreatedAt:yyyy-MM-dd HH:mm}")}}
                    {{BuildLine("Vence", $"{transaction.ExpiresAt:yyyy-MM-dd HH:mm}")}}
                </section>
                <button onclick="window.print()">Imprimir documento</button>
            </main>
        </body>
        </html>
        """;
    }

    private static string BuildLine(string label, string value)
    {
        return $"""<div class="line"><span>{Encode(label)}</span><strong>{Encode(value)}</strong></div>""";
    }

    private static string BuildQrImage(string qrUrl)
    {
        if (string.IsNullOrWhiteSpace(qrUrl))
        {
            return """<p class="muted">Pago en efectivo: no requiere codigo QR.</p>""";
        }

        return $"""<img class="qr" src="{Encode(qrUrl)}" alt="QR de pago local">""";
    }

    private static string Encode(string value) => WebUtility.HtmlEncode(value);
}
