const TechStackIcon = ({ TechStackIcon, Language }) => {
  return (
    <div className="p-6 rounded-xl bg-[#0b0a1c] border border-white/15 hover:border-indigo-400/40 transition-colors duration-200 flex flex-col items-center justify-center gap-3">
      <img
        src={TechStackIcon}
        alt={`${Language} icon`}
        width={80}
        height={80}
        className="h-16 w-16 md:h-20 md:w-20 object-contain"
      />
      <span className="text-slate-200 font-semibold text-sm md:text-base tracking-wide">
        {Language}
      </span>
    </div>
  );
};

export default TechStackIcon;
