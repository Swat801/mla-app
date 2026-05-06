export const TableCell = ({ children, className = "" }) => {
    return <td className={`px-4 py-3 text-center text-sm ${className}`}>{children}</td>;
};

export const NoDataDisplay = ({ colspan }) => {
    return (
        <tr>
            <td className="px-4 py-3 font-semibold text-center text-gray-800 dark:text-white/50" colSpan={colspan}>
                No Data to Display
            </td>
        </tr>
    );
};
