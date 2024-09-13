import SearchForm from "@/components/SearchForm";

export default function Home() {
  return (
    <main className="container mx-auto p-4">
      <h1 className="text-3xl font-bold mb-4">Adobe Stock Title Scraper</h1>
      <SearchForm />
    </main>
  );
}
