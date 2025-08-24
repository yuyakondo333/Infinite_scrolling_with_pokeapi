import Image from "next/image";
import { getData } from "@/components/DataFetchComponent";

export default async function Home() {
  await getData();
  return (
    <div>
      <h1>Pokemon App</h1>
      <p>コンソールを確認してください</p>
    </div>
  );
}
