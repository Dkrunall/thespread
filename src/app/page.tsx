import ChurnProcess from "@/components/ChurnProcess";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Hero, { HeroIntro } from "@/components/Hero";
import MoodQuiz from "@/components/MoodQuiz";
import ProductGrid from "@/components/ProductGrid";
import ServingSecrets from "@/components/ServingSecrets";
import SubscribeSave from "@/components/SubscribeSave";
import VideoStories from "@/components/VideoStories";
import WelcomeOffer from "@/components/WelcomeOffer";
import { getInstagramPosts } from "@/lib/instagram";
import type { Metadata } from "next";
import { homeFaqs, jsonLd } from "@/data/seo";

export const metadata: Metadata = { alternates: { canonical: "/" }, openGraph: { url: "/" } };

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: homeFaqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default async function Home() {
  const posts = await getInstagramPosts();
  return (
    <>
      <Header />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }} />
      <main className="flex-1">
        <HeroIntro />
        <ProductGrid />
        <Hero />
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
