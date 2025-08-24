import Image from "next/image";
import { getData } from "@/components/DataFetchComponent";

export default async function Home() {
  const pokemonList = await getData();
  return (
    <div className="container mx-auto my-4">
      <h1 className="text-lg text-center">Poke API を使った無限スクロール</h1>
      <ul className="grid grid-cols-3 gap-4 m-4">
        {pokemonList.map(pokemon => (
          <li key={pokemon.id} className="mx-auto p-4 border rounded-lg">
            <Image
              src={pokemon.image}
              width={200}
              height={200}
              alt={`${pokemon.name}の画像`}
            />
            <div>
              <label>キャラクター名: </label>
              <span>{pokemon.name}</span>
            </div>
            <div>
              <label>タイプ: </label>
              <span>{pokemon.type.join(', ')}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
