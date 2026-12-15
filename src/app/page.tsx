import ChurnProcess from "@/components/ChurnProcess";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import MoodQuiz from "@/components/MoodQuiz";
import ProductGrid from "@/components/ProductGrid";
import ServingSecrets from "@/components/ServingSecrets";
import SubscribeSave from "@/components/SubscribeSave";
import VideoStories from "@/components/VideoStories";
import WelcomeOffer from "@/components/WelcomeOffer";
import { getInstagramPosts } from "@/lib/instagram";

export default async function Home() {
  const posts = await getInstagramPosts();
  return (
    <>
      <Header />
      <main className="flex-1">
        <Hero />
        <ProductGrid />
        <SubscribeSave />
        <ChurnProcess />
        <VideoStories posts={posts} />
        <ServingSecrets />
      </main>
      <Footer />
      <MoodQuiz />
      <WelcomeOffer />
    </>
  );
}
