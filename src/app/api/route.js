export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const offset = parseInt(searchParams.get('offset') || '0');
  const limit = parseInt(searchParams.get('limit') || '9');

  // キャッシュ制御: 1時間新鮮、24時間は古いデータでも使用可能
  const headers = {
    'Cache-Control': 'public, max-age=3600, stale-while-revalidate=86400',
    'Content-Type': 'application/json',
  };

  try {
    const pokemonPromises = [];

    for (let i = offset + 1; i <= offset + limit; i++) {
      pokemonPromises.push(
        fetch(`https://pokeapi.co/api/v2/pokemon/${i}`)
          .then((res) => res.json())
          .catch(() => null) // 存在しないポケモンID対応
      );
    }

    const pokemonData = await Promise.all(pokemonPromises);

    const pokemon = pokemonData.filter(Boolean).map((data) => ({
      id: data.id,
      name: data.name,
      image: data.sprites.other['official-artwork'].front_default,
      type: data.types.map((type) => type.type.name),
    }));

    return Response.json(
      {
        pokemon,
        hasMore: offset + limit < 1010, // ポケモン総数1010匹を基準とする
      },
      { headers }
    );
  } catch (error) {
    return Response.json(
      { error: 'データの取得に失敗しました' },
      { status: 500, headers }
    );
  }
}
