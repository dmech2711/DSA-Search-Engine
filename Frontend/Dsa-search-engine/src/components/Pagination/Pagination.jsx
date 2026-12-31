
import "./Pagination.css";

const Pagination = ({ page, totalPages, onPageChange }) => {
    if (totalPages <= 1) return null;

    return (
        <div className="pagination-container">

            <button
                className="pagination-btn"
                disabled={page === 1}
                onClick={() => onPageChange(page - 1)}
            >
                ⏮️Previous
            </button>

            <span className="pagination-info">
                Page <strong>{page}</strong> of <strong>{totalPages}</strong>
            </span>

            <button
                className="pagination-btn"
                disabled={page === totalPages}
                onClick={() => onPageChange(page + 1)}
            >
                Next⏭️
            </button>

        </div>
    );
};

export default Pagination;
