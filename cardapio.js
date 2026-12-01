/* ==========================================================================
   PROJETO : 3B Burguers
   ARQUIVO : cardapio.js · Versão 3.7.0
   DESCRIÇÃO: Dados do cardápio em formato pipe-separated.
   ORDEM DOS CAMPOS: Nome | Descrição | Preço | Imagem
   NOTA: Use 'null' para preços a confirmar. As imagens devem estar na raiz.
   ========================================================================== */

'use strict';

window.CARDAPIO = [
  {
    id: 'burgers',
    curto: 'Burgers',
    titulo: 'Burgers artesanais · 160g',
    dados: `
Banhota Burguer|Chicken Supreme, queijo prato, alface americana, picles e molho rosé no pão brioche.|38.90|burger1.webp
Bella Burguer|Burguer 160g, cheddar, bacon crocante, onion rings e barbecue no pão macio.|40.90|burger2.webp
Clarinha Burguer|Burguer 160g com queijo prato no pão brioche chapeado na manteiga.|35.00|burger3.webp
Iel’s Burguer|Burguer 160g, cheddar, farofa de bacon, cebola salteada, picles e maionese verde no pão australiano.|39.90|burger4.webp
Joca Burguer|Burguer 160g, queijo prato, alface, tomate, cebola roxa e maionese verde no pão brioche.|38.90|burger5.webp
Jow Burguer|Burguer 160g, cheddar, catupiry gratinado, geleia de bacon e maionese verde no pão brioche.|40.90|burger6.webp
Mariah Burguer|Burguer 160g, cheddar cremoso e bacon crocante triturado no pão brioche.|40.00|burger7.webp
Padilha Burguer|Burguer 160g, cheddar, bacon crocante, cebola caramelizada e maionese verde no pão brioche.|40.00|burger8.webp
Pool’s Burguer|Burguer 160g, cheddar, 100g de catupiry empanado, bacon, cebola roxa e maionese verde.|50.40|burger9.webp
`
  },
  {
    id: 'smash',
    curto: 'Smash',
    titulo: 'Smash burgers',
    dados: `
Leoro Smash Burguer|Smash de 70g, cheddar e maionese verde da casa no pão brioche.|24.90|smash1.webp
Duplo Smash Nutt|Dois smashes de 70g, cheddar e maionese verde no pão brioche.|36.40|smash2.webp
Gimelo Burguers|Dois smashes de 70g, cheddar, picles, cebola, ketchup e mostarda no pão brioche.|37.00|smash3.webp
`
  },
  {
    id: 'veg',
    curto: 'Veg',
    titulo: 'Vegetarianos',
    dados: `
Veg Burger|Burger vegetariano com mix de grãos, queijo e molho da casa no pão brioche.|36.90|veg.webp
`
  },
  {
    id: 'combos',
    curto: 'Combos',
    titulo: 'Combos',
    dados: `
Combo 3B|Burger artesanal + batata + refrigerante lata. Consulte as opções disponíveis.|49.90|combo.webp
`
  },
  {
    id: 'milkshakes',
    curto: 'Milk Shakes',
    titulo: 'Milk shakes · 360ml',
    dados: `
Milk Shake de Morango|Cremoso, feito na hora com morango.|26.90|milkshake1.webp
Milk Shake de Nutella|Cremoso, com Nutella.|28.90|milkshake2.webp
Milk Shake de Nutella com Leite Ninho|Nutella com Leite Ninho.|29.90|milkshake3.webp
Milk Shake de Ovomaltine|Cremoso, com Ovomaltine.|26.90|milkshake4.webp
`
  },
  {
    id: 'acompanhamentos',
    curto: 'Acompanhamentos',
    titulo: 'Acompanhamentos',
    dados: `
Batata frita|Porção individual.|21.40|add1.webp
Batata com cheddar e bacon|Porção individual.|26.00|add2.webp
Onion rings|Anéis de cebola empanados.|20.15|add5.webp
Nuggets (6 un.)|Porção com 6 nuggets.|21.50|add3.webp
Nuggets (10 un.)|Porção com 10 nuggets.|26.10|add3.webp
`
  },
  {
    id: 'molhos',
    curto: 'Molhos',
    titulo: 'Molhos',
    dados: `
Molho barbecue|Defumado da casa.|04.50|molho1.webp
Maionese verde|Receita da casa.|04.50|molho2.webp
Molho rosé|Cremoso e levemente picante.|04.50|molho3.webp
`
  },
  {
    id: 'bebidas',
    curto: 'Bebidas',
    titulo: 'Bebidas',
    dados: `
Coca-Cola|Lata 350ml.|08.50|coca.webp
Guaraná Antarctica|Lata 350ml.|08.50|guarana.webp
`
  }
];