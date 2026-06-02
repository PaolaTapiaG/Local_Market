// BAD SMELL: generador QR defectuoso o simulado.
// Genera bloques con hash, pero no necesariamente un QR real.

using System.Security.Cryptography;
using System.Text;

namespace EvidenciasBadSmells.Antes;

public sealed class SimulatedLocalQrPaymentGateway
{
    public string GenerateQrSvg(string reference, decimal total)
    {
        string payload = $"{reference}|{total}|LOCAL";
        byte[] hash = SHA256.HashData(Encoding.UTF8.GetBytes(payload));
        bool[,] blocks = BuildQrBlocks(hash);
        return BuildSvg(blocks, reference, total);
    }

    private static bool[,] BuildQrBlocks(byte[] hash)
    {
        bool[,] blocks = new bool[21, 21];

        for (int row = 0; row < 21; row++)
            for (int col = 0; col < 21; col++)
                blocks[row, col] = hash[(row * 21 + col) % hash.Length] % 2 == 0;

        return blocks;
    }

    private static string BuildSvg(bool[,] blocks, string reference, decimal total)
    {
        var svg = new StringBuilder("<svg xmlns='http://www.w3.org/2000/svg' width='210' height='210'>");

        for (int row = 0; row < 21; row++)
            for (int col = 0; col < 21; col++)
                if (blocks[row, col])
                    svg.Append($"<rect x='{col * 10}' y='{row * 10}' width='10' height='10' fill='black'/>");

        svg.Append($"<text x='10' y='205'>{reference} - {total}</text></svg>");
        return svg.ToString();
    }
}
