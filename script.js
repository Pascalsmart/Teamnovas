const faqs = document.querySelectorAll('.faq');

faqs.forEach(faq => {
  faq.querySelector(".faq-header").addEventListener("click",()=>{
    faq.classList.toggle("active");
  })
});

    const logo = document.getElementById("logo");
    const fullText = "XC jecks";
    let minLength = 2; // leave only "S"

    window.addEventListener("scroll", () => {
      let scroll = window.scrollY;
      let maxScroll = 300; // adjust scroll distance for full effect

      // calculate how many letters to keep based on scroll
      let keep = Math.max(
        minLength,
        fullText.length - Math.floor((scroll / maxScroll) * fullText.length)
      );

      logo.textContent = fullText.slice(0, keep);
    });