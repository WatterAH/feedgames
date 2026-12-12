const Card = () => {
  return (
    <>
      <div className="fixed bg-(--foreground) border-(--border) md:rounded-t-3xl sm:shadow-md sm:border-x sm:border-t bottom-0 max-w-2xl w-full h-screen md:h-[90%] ml:20 duration-500"></div>
      <div className="fixed z-20 top-[10%] hidden md:block max-w-2xl w-full h-6 rounded-t-3xl border-x border-t border-(--border) shadow-[0_0_0_24px_var(--background)] [clip-path:inset(-24px_-24px_0_-24px)] pointer-events-none duration-500"></div>
    </>
  );
};

export default Card;
