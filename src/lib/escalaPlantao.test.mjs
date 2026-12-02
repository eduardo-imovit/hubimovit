// Testes da leitura da escala de plantão. Rodar com: node --test src/lib/escalaPlantao.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { montarEscala } from './escalaPlantao.js'

// monta "palavras" como o pdf.js entrega: x por coluna, y decrescendo linha a linha
const COL = { data: 50, dia: 150, manha: 350, tarde: 600 }
function pdfFalso(cabecalho, linhas, rodape) {
  const palavras = [{ texto: 'Período: 01/12/2026 a 04/01/2027', x: 250, largura: 200, y: 800, pagina: 1 }]
  palavras.push(
    { texto: 'Data', x: COL.data, largura: 20, y: 780, pagina: 1 },
    { texto: 'Dia', x: COL.dia, largura: 20, y: 780, pagina: 1 },
    { texto: cabecalho.manha, x: COL.manha, largura: 80, y: 780, pagina: 1 },
    { texto: cabecalho.tarde, x: COL.tarde, largura: 80, y: 780, pagina: 1 },
  )
  linhas.forEach(([data, dia, manha, tarde], i) => {
    const y = 760 - i * 20
    palavras.push({ texto: data, x: COL.data, largura: 25, y, pagina: 1 }, { texto: dia, x: COL.dia, largura: 50, y, pagina: 1 })
    if (manha) palavras.push({ texto: manha, x: COL.manha, largura: 40, y, pagina: 1 })
    if (tarde) palavras.push({ texto: tarde, x: COL.tarde, largura: 40, y, pagina: 1 })
  })
  if (rodape) palavras.push({ texto: rodape, x: 50, largura: 700, y: 100, pagina: 1 })
  return palavras
}

test('aceita o cabeçalho "Período da manhã" / "Período da tarde"', () => {
  const escala = montarEscala(pdfFalso({ manha: 'Período da manhã', tarde: 'Período da tarde' }, [['01/12', 'Terça-feira', 'Lucas', 'Fernanda']]))
  assert.deepEqual(escala, [{ data: '2026-12-01', dia: 'Terça-feira', manha: 'Lucas', tarde: 'Fernanda' }])
})

test('continua aceitando o cabeçalho curto MANHÃ / TARDE', () => {
  const escala = montarEscala(pdfFalso({ manha: 'MANHÃ', tarde: 'TARDE' }, [['04/11', 'Quarta', 'Gabriel', 'Sandra']]))
  assert.equal(escala[0].manha, 'Gabriel')
})

test('não confunde o rodapé que cita manhã e tarde com o cabeçalho', () => {
  const rodape = 'Na segunda-feira de manhã, permanece o corretor do fim de semana; à tarde, segue o rodízio.'
  const escala = montarEscala(pdfFalso({ manha: 'Período da manhã', tarde: 'Período da tarde' }, [['01/12', 'Terça-feira', 'Lucas', 'Fernanda']], rodape))
  assert.equal(escala.length, 1)
})

test('escala que atravessa o ano: janeiro vira o ano seguinte', () => {
  const escala = montarEscala(pdfFalso({ manha: 'Período da manhã', tarde: 'Período da tarde' }, [
    ['31/12', 'Quinta-feira', 'Gabriel', 'Sandra'],
    ['01/01', 'Sexta-feira', 'Daniela', 'Giovana'],
    ['02/01', 'Sábado', 'Lucas (plantão do fim de semana)', '—'],
  ]))
  assert.deepEqual(escala.map((l) => l.data), ['2026-12-31', '2027-01-01', '2027-01-02'])
  assert.equal(escala[2].manha, 'Lucas')
  assert.equal(escala[2].tarde, '')
})
