export default function WorkspaceLoading() {
  return <div className="page-wrap"><div className="skeleton h-7 w-44" /><div className="skeleton mt-3 h-3 w-72 max-w-full" /><div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl lg:grid-cols-4">{[0,1,2,3].map((item) => <div key={item} className="skeleton h-24 rounded-none" />)}</div><div className="skeleton mt-5 h-[420px]" /></div>;
}
