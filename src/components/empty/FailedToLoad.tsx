import { Link } from "react-router";

const FailedToLoad = () => {
  return (
    <div className="flex h-screen flex-col items-center justify-center">
      <h3 className="mb-1 text-[1.5rem] font-bold">This page didn't load</h3>
      <p className="text-LIGHT-TEXT">
        Something went wrong on our end. You can try refreshing or head back
        home.
      </p>

      <div className="mt-4 flex gap-2">
        {" "}
        <button
          className="bg-GREEN rounded-md px-2 py-0.5 text-white"
          onClick={() => location.reload()}
        >
          Try again
        </button>
        <Link to="/" className="border-BORDER rounded-md border px-2 py-0.5">
          Go home
        </Link>
      </div>
    </div>
  );
};

export default FailedToLoad;
