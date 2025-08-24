export async function getData() {
  try {
    const numbers = Array.from({ length: 9 }, (_, i) => i + 1);

    const getPokemonData = async (id) => {
      const pokeAPI = `https://pokeapi.co/api/v2/pokemon/${id}`;
      const res = await fetch(pokeAPI);
      const data = await res.json();
      return data
    };

    // キャラクター名を日本語で取得
    const japaneseCharacterName = async (data) => {
      const speciesRes = await fetch(data.species.url);
      const speciesData = await speciesRes.json();
      const japaneseName = speciesData.names.find(
        (name) =>
          name.language.name === 'ja-Hrkt' || name.language.name === 'ja'
      );
      return japaneseName ? japaneseName.name : 'Unknown';
    };

    // タイプ名を日本語で取得
    const japaneseTypes = async (data) => {
      return await Promise.all(
        data.types.map(async (typeInfo) => {
          const typeRes = await fetch(typeInfo.type.url);
          const typeData = await typeRes.json();
          const types = typeData.names.find(
            (name) =>
              name.language.name === 'ja-Hrkt' || name.language.name === 'ja'
          );
          return types ? types.name : typeInfo.type.name;
        })
      );
    };

    //
    const pokemonList = await Promise.all(
      numbers.map(async (id) => {
        const pokemonData = await getPokemonData(id);
        return {
          id: pokemonData.id,
          image: pokemonData.sprites.other['official-artwork'].front_default,
          name: await japaneseCharacterName(pokemonData),
          type: await japaneseTypes(pokemonData),
        };
      })
    );

    console.log('抜き出したデータ', pokemonList);
    return pokemonList;
  } catch (error) {
    console.error('エラー', error);
  }
}
