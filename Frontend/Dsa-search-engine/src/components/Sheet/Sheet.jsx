
import { useEffect, useState } from "react";
import Navbar from "../Navbar/Navbar";
import SheetCard from "./SheetCard/SheetCard.jsx";
import { API_URL } from "../../config.js";
import "./Sheet.css";
import { toast } from "react-toastify";

const Sheets = () => {
    const [sheets, setSheets] = useState([]);
    const [sheetTitle, setSheetTitle] = useState("");
    const [prompt, setPrompt] = useState("");
    const [loading, setLoading] = useState(false);

    const token = localStorage.getItem("token");

    const getSheet = async () => {
        try {
            const res = await fetch(
                `${API_URL}/sheet/my-sheets`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const data = await res.json();

            if (res.ok && Array.isArray(data.sheets)) {
                setSheets(data.sheets);
            } else {
                setSheets([]);
            }
        } catch (err) {
            console.error("Fetch sheets error:", err);
        }
    };

    useEffect(() => {
        getSheet();
    }, []);

    const handleGenerate = async () => {
        if (!prompt.trim() || loading) return;

        const toastId = toast.loading("Generating your sheet...");

        try {
            const res = await fetch(
                `${API_URL}/sheet/generate`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                        prompt,
                        sheetTitle,
                    }),
                }
            );

            if (res.ok) {
                toast.update(toastId, {
                    render: "Sheet generated successfully!",
                    type: "success",
                    isLoading: false,
                    autoClose: 1500,
                });
                setSheetTitle("");
                setPrompt("");
                await getSheet();
            }
        } catch (err) {
            toast.update(toastId, {
                render: "An error occurred. Please try again.",
                type: "error",
                isLoading: false,
                autoClose: 3000,
            });
            console.error("Generate error:", err);
        }
    };

    const handleDeleted = (sid) => {
        setSheets((prev) =>
            prev.filter((s) => s.SID !== sid)
        );
    };

    return (
        <div className="sheets-page">
            <Navbar />

            <main className="sheets-container">

                <div className="sheets-heading">
                    <div>
                        <h1>My Sheets</h1>
                        <p>Create and manage your personalized DSA sheets.</p>
                    </div>

                    <span className="sheet-total">
                        {sheets.length} Sheets
                    </span>
                </div>

                <section className="sheet-generator">

                    <div className="generator-heading">
                        <h2>Create New Sheet</h2>
                        <p>
                            Generate a personalized problem sheet using AI.
                        </p>
                    </div>

                    <div className="generator-form">

                        <input
                            type="text"
                            placeholder="Sheet Name"
                            value={sheetTitle}
                            onChange={(e) =>
                                setSheetTitle(e.target.value)
                            }
                        />

                        <input
                            type="text"
                            placeholder="Enter Prompt (e.g. 5 DP problems)"
                            value={prompt}
                            onChange={(e) =>
                                setPrompt(e.target.value)
                            }
                            onKeyDown={(e) => {
                                if (e.key === "Enter") handleGenerate();
                            }}
                        />

                        <button
                            onClick={handleGenerate}
                            disabled={loading || !prompt.trim()}
                        >
                            {loading ? "Generating..." : "Generate"}
                        </button>

                    </div>
                </section>

                <section className="sheets-list">

                    <div className="sheets-list-heading">
                        <h2>Your Collections</h2>
                        <span>{sheets.length} collections</span>
                    </div>

                    {sheets.length === 0 ? (
                        <div className="empty-sheets">
                            <div className="empty-icon">📚</div>
                            <h3>No sheets created yet</h3>
                            <p>
                                Enter a topic above and generate your
                                first personalized DSA sheet.
                            </p>
                        </div>
                    ) : (
                        sheets.map((sheet) => (
                            <SheetCard
                                key={sheet.SID}
                                sheet={sheet}
                                onDeleted={handleDeleted}
                            />
                        ))
                    )}

                </section>

            </main>
        </div>
    );
};

export default Sheets;
