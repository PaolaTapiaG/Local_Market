import { Button, Spinner } from '../ui'

type PaymentButtonProps = {
  pagando: boolean
  onPagar: () => void
}

export function PaymentButton({ pagando, onPagar }: PaymentButtonProps) {
  return (
    <Button
      className="w-full"
      onClick={onPagar}
      disabled={pagando}
      variant="primary"
    >
      {pagando ? (
        <>
          <Spinner size="sm" color="white" className="mr-2" />
          Generando QR...
        </>
      ) : (
        <>Pagar con QR local</>
      )}
    </Button>
  )
}
