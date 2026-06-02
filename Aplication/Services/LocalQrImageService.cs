using System.Text;

namespace Aplication.Services;

public sealed class LocalQrImageService : IQrGenerationService
{
    private const string QrSvg = """
        <svg xmlns="http://www.w3.org/2000/svg" width="420" height="520" viewBox="0 0 420 520">
          <rect width="420" height="520" rx="28" fill="#fbf5e8"/>
          <text x="210" y="54" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="700" fill="#33411f">Pago local</text>
          <path d="M92 84h48M280 84h48" stroke="#c85025" stroke-width="5"/>
          <text x="210" y="93" text-anchor="middle" font-family="Arial, sans-serif" font-size="25" font-weight="700" fill="#cf5a2f">QR local</text>
          <rect x="44" y="120" width="332" height="332" rx="18" fill="#fffdf8" stroke="#f0dfc6" stroke-width="7"/>
          <g fill="#111">
            <path d="M72 148h70v14H72zm0 14h14v42H72zm56 0h14v42h-14zm-42 14h42v42H86zm-14 56h70v14H72z"/>
            <path d="M278 148h70v14h-70zm0 14h14v42h-14zm56 0h14v42h-14zm-42 14h42v42h-42zm-14 56h70v14h-70z"/>
            <path d="M72 354h70v14H72zm0 14h14v42H72zm56 0h14v42h-14zm-42 14h42v42H86zm-14 56h70v14H72z"/>
            <rect x="166" y="148" width="14" height="14"/><rect x="194" y="148" width="14" height="14"/><rect x="236" y="148" width="14" height="14"/>
            <rect x="152" y="176" width="14" height="14"/><rect x="180" y="176" width="42" height="14"/><rect x="250" y="176" width="14" height="14"/>
            <rect x="166" y="204" width="28" height="14"/><rect x="222" y="204" width="42" height="14"/>
            <rect x="152" y="232" width="14" height="14"/><rect x="194" y="232" width="14" height="14"/><rect x="236" y="232" width="28" height="14"/>
            <rect x="152" y="260" width="42" height="14"/><rect x="222" y="260" width="14" height="14"/><rect x="264" y="260" width="42" height="14"/>
            <rect x="72" y="274" width="28" height="14"/><rect x="128" y="274" width="42" height="14"/><rect x="194" y="274" width="42" height="14"/><rect x="278" y="274" width="28" height="14"/><rect x="334" y="274" width="14" height="14"/>
            <rect x="100" y="302" width="28" height="14"/><rect x="152" y="302" width="14" height="14"/><rect x="180" y="302" width="42" height="14"/><rect x="250" y="302" width="28" height="14"/><rect x="306" y="302" width="42" height="14"/>
            <rect x="152" y="330" width="56" height="14"/><rect x="236" y="330" width="14" height="14"/><rect x="278" y="330" width="28" height="14"/><rect x="334" y="330" width="14" height="14"/>
            <rect x="166" y="358" width="14" height="14"/><rect x="208" y="358" width="42" height="14"/><rect x="264" y="358" width="28" height="14"/><rect x="320" y="358" width="28" height="14"/>
            <rect x="152" y="386" width="42" height="14"/><rect x="222" y="386" width="14" height="14"/><rect x="250" y="386" width="56" height="14"/><rect x="334" y="386" width="14" height="14"/>
            <rect x="180" y="414" width="28" height="14"/><rect x="236" y="414" width="42" height="14"/><rect x="306" y="414" width="42" height="14"/>
          </g>
          <circle cx="91" cy="488" r="25" fill="#5a632d"/>
          <path d="M78 488h26M82 478h18l4 10H78l4-10ZM84 488v13M100 488v13M76 501h30" stroke="#fff8e8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
          <text x="132" y="500" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#33411f">Mercado Local</text>
        </svg>
        """;

    public string GenerateQrDataUrl(string reference, decimal total, string paymentMethod)
    {
        return $"data:image/svg+xml;base64,{Convert.ToBase64String(Encoding.UTF8.GetBytes(QrSvg))}";
    }
}
