import useRunScripts from "../services/use-run-scripts";

export default function RunScriptsButton() {
  const { error, isPending, runScripts } = useRunScripts();

  return (
    <button
      onClick={runScripts}
      disabled={isPending}
      className="text-white bg-primary-purple hover:bg-primary-purple-dark px-3 py-2 rounded-md hover:cursor-pointer text-nowrap mt-4"
    >
      {isPending ? "Running..." : "Run Scripts"}
    </button>
  );
}
