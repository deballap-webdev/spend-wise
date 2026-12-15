const Footer = () => {
  const yr = new Date().getFullYear();
  return (
    <footer className="border-t-BORDER text-LIGHT-TEXT bg-INPUT-BG fixed bottom-0 z-20 w-full border-t p-2 text-[0.8rem]">
      © {yr} spendWise
    </footer>
  );
};

export default Footer;
