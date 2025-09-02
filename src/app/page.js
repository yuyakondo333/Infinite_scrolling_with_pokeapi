'use client';

import Image from 'next/image';
import { useEffect } from 'react';
import useSWRInfinite from 'swr/infinite';

const fetcher = (url) => fetch(url).then((res) => res.json());

// getKeyファンクション - ページインデックスと前のページのデータを受け取る
const getKey = (pageIndex, previousPageData) => {
  if (pageIndex === 0) return '/api?offset=0&limit=9';
  if (!previousPageData || !previousPageData.hasMore) return null;  // 最後のページに到達

  const offset = pageIndex * 9;
  return `/api?offset=${offset}&limit=9`;
};

export default function Home() {
  const {
    data,
    error,
    mutate,
    size,
    setSize,
    isValidating,
    isLoading,
  } = useSWRInfinite(getKey, fetcher);

  const pokemonList = data ? data.flatMap((page) => page.pokemon) : [];
  const hasMore = data ? data[data.length - 1]?.hasMore : true;

  const loadMore = () => {
    if (!isValidating && hasMore) {
      setSize(size + 1);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + window.scrollY >=
          document.body.offsetHeight - 100 &&
        !isValidating &&
        hasMore
      ) {
        setSize((prev) => prev + 1);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isValidating, hasMore, setSize]);

  if (error) {
    return (
      <div className="container mx-auto my-4 text-center">
        <h1 className="text-lg text-center">Poke API を使った無限スクロール</h1>
        <p className="text-red-500 mt-8">
          データの取得に失敗しました: {error.message}
        </p>
        <button
          onClick={() => mutate()}
          className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          再試行
        </button>
      </div>
    );
  }

  return (
    <div className="container mx-auto my-4">
      <h1 className="text-lg text-center">Poke API を使った無限スクロール</h1>
      <p className="text-md text-center my-6">
        スクロールすることで9匹ずつポケモンが増えます
      </p>

      {/* 初回ローディング */}
      {isLoading && (
        <div className="text-center my-8">
          <p>ポケモンを読み込み中...</p>
        </div>
      )}

      {/* ポケモンリスト */}
      <ul className="grid grid-cols-3 gap-4 m-4">
        {pokemonList.map((pokemon, index) => (
          <li
            key={`${pokemon.id}-${index}`}
            className="mx-auto p-4 border rounded-lg"
          >
            <Image
              src={pokemon.image}
              width={200}
              height={200}
              alt={`${pokemon.name}の画像`}
              {...(index < 6 ? { priority: true } : { loading: 'lazy' })}
            />
            <div>
              <label>Character Name: </label>
              <span>{pokemon.name}</span>
            </div>
            <div>
              <label>Types: </label>
              <span>{pokemon.type.join(', ')}</span>
            </div>
          </li>
        ))}
      </ul>

      {/* 追加読み込み中 */}
      {isValidating && !isLoading && (
        <div className="text-center my-8">
          <p>さらにポケモンを読み込み中...</p>
        </div>
      )}

      {/* これ以上データがない場合 */}
      {!hasMore && pokemonList.length > 0 && (
        <div className="text-center my-8">
          <p>全てのポケモンを表示しました！</p>
          <p className="text-gray-600">総数: {pokemonList.length}匹</p>
        </div>
      )}
    </div>
  );
}
