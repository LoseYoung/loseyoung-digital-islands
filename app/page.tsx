import Navigation from "./navigation";
import Opening from "./opening";
import { Projects, Photograph } from "./projects";
import { Wordmark } from "./icons";

export default function Home() {
  return <>
    <a className="skip" href="#photos">跳至作品</a>
    <Navigation />
    <main id="home">
      <Opening><Photograph/></Opening>
      <Projects/>
    </main>
    <footer><Wordmark/><span lang="en">© 2026 LoseYoung</span><a href="#home">回到首页</a></footer>
  </>;
}
