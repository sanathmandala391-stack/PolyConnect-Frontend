import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

const MARKDOWN_COMPONENTS = {
  a: ({ ...props }) => (
    <a
      className="text-[#007b99] underline font-semibold"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    />
  ),
  table: ({ ...props }) => (
    <div className="overflow-x-auto my-2">
      <table className="border-collapse border border-[#dddddd] w-full text-[11.5px]" {...props} />
    </div>
  ),
  th: ({ ...props }) => (
    <th className="border border-[#dddddd] bg-[#f5f7f9] p-1.5 text-left font-bold text-[#333333]" {...props} />
  ),
  td: ({ ...props }) => (
    <td className="border border-[#dddddd] p-1.5 text-[#333333]" {...props} />
  ),
  code: ({ inline, ...props }) =>
    inline ? (
      <code className="bg-[#f5f7f9] text-[#0f3d6e] px-1 py-0.5 font-mono text-[11.5px]" {...props} />
    ) : (
      <pre className="bg-[#212529] text-white p-2 overflow-x-auto my-1 font-mono text-[11.5px] rounded-[2px]">
        <code {...props} />
      </pre>
    ),
};

export default function AssistantMessageMarkdown({ content }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeKatex]}
      components={MARKDOWN_COMPONENTS}
    >
      {content}
    </ReactMarkdown>
  );
}
