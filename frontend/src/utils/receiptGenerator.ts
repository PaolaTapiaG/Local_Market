interface ReceiptData {
  orderId: string
  paymentMethod: string
  amount: number
  timestamp: Date
  customerName: string
  customerEmail: string
  items: Array<{
    name: string
    quantity: number
    unitPrice: number
    subtotal: number
  }>
  subtotal: number
  shipping: number
  total: number
  reference?: string
}

export function generateReceiptHTML(data: ReceiptData): string {
  return `
    <!doctype html>
    <html lang="es">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <title>Comprobante ${escapeHtml(data.orderId)}</title>
      <style>${receiptStyles}</style>
    </head>
    <body>
      <main class="receipt">
        <header>
          <h1>Mercado Local</h1>
          <p>Comprobante de pago</p>
        </header>
        <section class="content">
          ${infoSection('Informacion de orden', [
            ['Orden', data.orderId],
            ['Fecha', formatDate(data.timestamp)],
            ['Metodo de pago', data.paymentMethod],
            ['Referencia', data.reference ?? 'Sin referencia'],
          ])}
          ${infoSection('Datos del cliente', [
            ['Nombre', data.customerName],
            ['Email', data.customerEmail],
          ])}
          <section>
            <h2>Productos</h2>
            <table>
              <thead>
                <tr><th>Producto</th><th>Cantidad</th><th>Precio</th><th>Subtotal</th></tr>
              </thead>
              <tbody>${data.items.map(buildItemRow).join('')}</tbody>
            </table>
          </section>
          <section class="totals">
            ${totalRow('Subtotal', data.subtotal)}
            ${totalRow('Envio', data.shipping)}
            ${totalRow('Total a pagar', data.total, true)}
          </section>
          <section class="status">
            <strong>Pago registrado correctamente</strong>
            <p>Conserva este documento para seguimiento de tu pedido.</p>
          </section>
        </section>
        <footer>
          <p>Gracias por comprar en Mercado Local</p>
          <p>Generado el ${formatDate(new Date())}</p>
        </footer>
      </main>
    </body>
    </html>
  `
}

export function downloadReceiptPDF(data: ReceiptData): void {
  const html = generateReceiptHTML(data)
  const url = createReceiptUrl(html)
  const iframe = document.createElement('iframe')
  iframe.style.display = 'none'
  iframe.src = url
  document.body.appendChild(iframe)
  iframe.onload = () => {
    setTimeout(() => {
      iframe.contentWindow?.print()
      document.body.removeChild(iframe)
      window.URL.revokeObjectURL(url)
    }, 250)
  }
}

export function downloadReceiptHTML(data: ReceiptData): void {
  const url = createReceiptUrl(generateReceiptHTML(data))
  const link = document.createElement('a')
  link.href = url
  link.download = `comprobante-${data.orderId}.html`
  link.click()
  window.URL.revokeObjectURL(url)
}

function infoSection(title: string, rows: Array<[string, string]>) {
  return `
    <section>
      <h2>${escapeHtml(title)}</h2>
      ${rows.map(([label, value]) => `
        <div class="row"><strong>${escapeHtml(label)}</strong><span>${escapeHtml(value)}</span></div>
      `).join('')}
    </section>
  `
}

function buildItemRow(item: ReceiptData['items'][number]) {
  return `
    <tr>
      <td>${escapeHtml(item.name)}</td>
      <td>${item.quantity}</td>
      <td>${formatCurrency(item.unitPrice)}</td>
      <td>${formatCurrency(item.subtotal)}</td>
    </tr>
  `
}

function totalRow(label: string, amount: number, strong = false) {
  return `<div class="row ${strong ? 'grand' : ''}"><strong>${escapeHtml(label)}</strong><span>${formatCurrency(amount)}</span></div>`
}

function createReceiptUrl(html: string) {
  return window.URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }))
}

function formatCurrency(amount: number) {
  return `Bs. ${amount.toFixed(2)}`
}

function formatDate(date: Date) {
  return date.toLocaleDateString('es-BO', {
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => htmlEntities[character])
}

const htmlEntities: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#039;',
}

const receiptStyles = `
  *{box-sizing:border-box}body{margin:0;background:#f5f1ea;font-family:Segoe UI,Arial,sans-serif;color:#2b211b}
  .receipt{max-width:680px;margin:28px auto;background:#fff;border:1px solid #e6d7c6;border-radius:10px;overflow:hidden;box-shadow:0 18px 42px rgba(55,42,30,.12)}
  header{background:#8b5a3c;color:#fff;padding:28px;text-align:center}h1{margin:0;font-size:30px}header p{margin:6px 0 0}
  .content{padding:28px}section{margin-bottom:24px}h2{margin:0 0 12px;font-size:13px;text-transform:uppercase;color:#6d5a4b;letter-spacing:.06em}
  .row{display:flex;justify-content:space-between;gap:16px;border-bottom:1px solid #efe6da;padding:9px 0;font-size:14px}.row span{text-align:right;color:#5f5045}
  table{width:100%;border-collapse:collapse}th,td{border-bottom:1px solid #efe6da;padding:10px;text-align:left;font-size:13px}th{background:#faf5ee;color:#3d3027}
  .grand{border-top:2px solid #8b5a3c;border-bottom:2px solid #8b5a3c;margin-top:10px;font-size:18px;color:#8b5a3c}
  .status{border-left:4px solid #315a2e;background:#eef5e8;border-radius:6px;padding:14px}.status p{margin:6px 0 0;color:#6b5344}
  footer{background:#faf5ee;border-top:1px solid #e6d7c6;padding:18px;text-align:center;font-size:12px;color:#7b6c61}
  @media print{body{background:#fff}.receipt{margin:0;box-shadow:none;border:0;border-radius:0}}
`
