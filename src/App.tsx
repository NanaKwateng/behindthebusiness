import { useEffect } from "react";
import { useRoute } from "./router";
import HomePage from "./home/HomePage";
import AboutPage from "./about/AboutPage";
import WhyPage from "./why/WhyPage";
import InvestmentPage from "./pages/InvestmentPage";
import ContactPage from "./pages/ContactPage";

const TITLES: Record<string, string> = {
  "/": "Behind the Business — You Have Enough on Your Plate. Let Us Take Care of the Rest",
  "/about-us": "About Us — Behind the Business",
  "/why-work-with-us": "Why Work With Us — Behind the Business",
  "/investment": "Investment — Behind the Business",
  "/contact-us": "Contact Us — Behind the Business",
};

export default function App() {
  const route = useRoute();

  useEffect(() => {
    document.title = TITLES[route] ?? TITLES["/"];
    document.documentElement.dataset.site = route === "/about-us" ? "lucid" : "portale";
    history.scrollRestoration = "manual";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [route]);

  switch (route) {
    case "/about-us":
      return <AboutPage key={route} />;
    case "/why-work-with-us":
      return <WhyPage key={route} />;
    case "/investment":
      return <InvestmentPage key={route} />;
    case "/contact-us":
      return <ContactPage key={route} />;
    default:
      return <HomePage key="/" />;
  }
}
