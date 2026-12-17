import Image from "next/image";
import type { PreviewQuestions } from "@/lib/paper";

export function Prompt({q, interactive = false}: {q: PreviewQuestions[number]; interactive?: boolean}) {
  const [text, ...blocks] = q.questionText.split("\n\n");
  return <>
      {q.imageIncludesText && q.imageUrl ? (
        <div key={q.id}>
          <a className="block overflow-hidden rounded-xl border border-line bg-white" href={q.imageUrl}
            target="_blank" rel="noopener noreferrer" aria-label={"Open original question " + q.questionNumber + " at full size"}>
            <Image unoptimized width={1300} height={460} className="w-full h-auto" priority
              alt={q.topic + " question from " + q.year + " with original formatting"} src={q.imageUrl}/>
          </a>
          <div className="flex justify-between flex-wrap gap-2 text-sm mt-3">
            <span className="text-muted">Source {q.sourcePages?.length === 1 ? "page" : "pages"} {q.sourcePages?.join("–")}</span>
            <a href={q.imageUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-accent underline">Open full size</a>
          </div>
          <details className="mt-5 rounded-xl border border-line p-4">
            <summary className="cursor-pointer font-semibold">Text version</summary>
            <p className="my-3 text-sm text-muted">
              {q.transcription === "OCR" ? "Scanned text" : "Extracted PDF text"} may contain errors, especially in formulas and tables. Refer to the original above.
            </p>
            <p className="whitespace-pre-line">{q.questionText}</p>
            {q.options && <ol className="mt-4 space-y-2">
              {Object.entries(q.options).map(([letter, option]) =>
                <li key={letter}><b>{letter}</b> {option === "(" + letter + ")" ? "See figure above" : option}</li>)}
            </ol>}
          </details>
        </div>
      ) : <>
      <h2 className="question-stem text-lg font-medium leading-relaxed">{text}</h2>
      {blocks.length === 2 && <div className="grid sm:grid-cols-2 gap-5 my-5">
        {blocks.map(block => <div className="whitespace-pre-line leading-8" key={block}>{block}</div>)}
      </div>}
      {blocks.length === 1 && <table className="mt-4 text-sm sm:text-base">
        <tbody>{blocks[0].split("\n").map((row, i) => {
          const Cell = i === 0 ? "th" : "td";
          return <tr key={row}>{row.split("\t").map((v, j) => <Cell className="border border-line p-2 text-center" key={j}>{v}</Cell>)}</tr>;
        })}</tbody>
      </table>}
      {q.imageUrl && <div className="bg-white rounded-xl p-3 my-4 border border-line"><a target="_blank" rel="noopener noreferrer" href={q.imageUrl} aria-label="Open full diagram">
        <Image unoptimized width={600} height={400} className="mx-auto max-w-full h-auto max-h-96 object-contain"
          alt={q.topic + " diagram for question " + q.questionNumber} src={q.imageUrl}/></a>
      </div>}
      {!interactive && q.options && <ol className="mt-5 grid gap-2">
        {Object.entries(q.options).map(([key,value]) => <li key={key} className="flex gap-3 rounded-lg bg-ink/4 px-4 py-3">
          <b className="text-accent">{key}</b>{value}
        </li>)}
      </ol>}
      </>}
  </>;
}
