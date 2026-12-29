export default function WebsiteLoader() {
  return (
    <div className="w-full flex flex-col items-center justify-center min-h-[45vh] py-12 px-4 select-none">
      <div className="flex flex-col items-center gap-3">
        <div className="w-9 h-9 border-[3px] border-[#bce3fb] border-t-[#2196f3] rounded-full animate-spin" />
        <p className="text-xs font-semibold text-slate-500 tracking-wide">
          Loading page...
        </p>
      </div>
    </div>
  );
}
