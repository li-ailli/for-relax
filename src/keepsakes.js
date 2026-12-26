import {loadCocktailCards} from './cocktail-cards.js';
import {loadDrinkStickers} from './drink-stickers.js';

export async function loadKeepsakes(canvas){
  const [cards,stickers]=await Promise.all([loadCocktailCards(canvas),loadDrinkStickers(canvas)]);
  return [...cards,...stickers];
}
