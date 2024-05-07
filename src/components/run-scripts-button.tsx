import useRunScripts from "../services/use-run-scripts";

export default function RunScriptsButton() {
  const { error, isPending, runScripts } = useRunScripts();

  return (
    <button
      onClick={runScripts}
      disabled={isPending}
      className="text-white hover:bg-primary-purple-dark hover:text-white px-3 py-2 rounded-md"
    >
      {isPending ? "Running..." : "Run Script"}
    </button>
  );
}
