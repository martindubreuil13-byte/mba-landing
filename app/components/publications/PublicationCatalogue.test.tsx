import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { PublicPublication } from "@/app/lib/publications/types";
import PublicationCatalogue from "./PublicationCatalogue";

const publication = (i:number): PublicPublication => ({
  slug:`fixture-${i}`, title:`Fixture title ${i}`, subtitle:`Fixture subtitle ${i}`, author:"Fixture author",
  introduction:`Fixture introduction ${i}`, description:"Read-only test fixture", readership:null, themes:[],
  availability:i===5?"forthcoming":"available", publicationYear:null, publicationDate:null, publisher:null,
  language:null, editions:[], retailers:[], related:[], cover:null, featured:false, updatedAt:"2027-01-02T00:00:00Z",
});

describe("publications shelf",()=>{
  it("server renders every current and future title, even without a cover or script",()=>{
    const html=renderToStaticMarkup(<PublicationCatalogue publications={Array.from({length:5},(_,i)=>publication(i+1))}/>);
    for(let i=1;i<=5;i++){
      expect(html).toContain(`href="/publications/fixture-${i}"`);
      expect(html).toContain(`Fixture introduction ${i}`);
      expect(html).toContain(`Fixture subtitle ${i}`);
    }
    expect(html).toContain("Forthcoming");
    expect(html).not.toMatch(/<li[^>]*\shidden/);
  });
});
