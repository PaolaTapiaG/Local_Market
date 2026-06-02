import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MarketplaceSearchBar } from './MarketplaceSearchBar'

test('notifica cambios de direccion, categoria y busqueda', async () => {
  const onCambiarDireccion = vi.fn()
  const onCambiarCategoria = vi.fn()
  const onBuscar = vi.fn()

  function Wrapper() {
    const [direccion, setDireccion] = useState('')
    const [categoria, setCategoria] = useState('')

    return (
      <MarketplaceSearchBar
        direccion={direccion}
        categoria={categoria}
        categorias={['Textiles', 'Ceramica']}
        onCambiarDireccion={(value: string) => {
          setDireccion(value)
          onCambiarDireccion(value)
        }}
        onCambiarCategoria={(value: string) => {
          setCategoria(value)
          onCambiarCategoria(value)
        }}
        onBuscar={onBuscar}
      />
    )
  }

  render(<Wrapper />)

  await userEvent.type(screen.getByLabelText('Direccion de entrega'), 'Tarija')
  await userEvent.selectOptions(screen.getByLabelText('Categoria'), 'Textiles')
  await userEvent.click(screen.getByRole('button', { name: 'Buscar' }))

  expect(onCambiarDireccion).toHaveBeenLastCalledWith('Tarija')
  expect(onCambiarCategoria).toHaveBeenCalledWith('Textiles')
  expect(onBuscar).toHaveBeenCalledTimes(1)
})
