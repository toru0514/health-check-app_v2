import { useState, useEffect, useCallback } from "react";
import axios from "axios";

const API = process.env.REACT_APP_API_URL;

const shiftYearMonth = (year, month, delta) => {
    const base = new Date(year, month - 1 + delta, 1);
    return { year: base.getFullYear(), month: base.getMonth() + 1 };
};

export const useHealthRecords = (year, month, lookbackMonths = 0) => {
    const [records, setRecords] = useState([]);
    const [names, setNames] = useState([]);

    const fetchRecords = useCallback(async () => {
        try {
            const targets = Array.from({ length: lookbackMonths + 1 }, (_, i) =>
                shiftYearMonth(year, month, -i)
            );
            const responses = await Promise.all(
                targets.map(({ year: y, month: m }) =>
                    axios.get(`${API}/api/health?year=${y}&month=${m}`)
                )
            );
            const merged = responses.flatMap((res) => res.data);
            setRecords(merged);
        } catch (err) {
            console.error("健康チェックデータ取得エラー", err);
        }
    }, [year, month, lookbackMonths]);

    const fetchNames = useCallback(async () => {
        try {
            const res = await axios.get(`${API}/api/names`);
            setNames(res.data.map(n => n.name));
        } catch (err) {
            console.error("氏名取得エラー", err);
        }
    }, []);

    const postRecord = async (record) => {
        try {
            await axios.post(`${API}/api/health`, record);
            await fetchRecords();
        } catch (err) {
            console.error("送信失敗", err);
        }
    };

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    useEffect(() => {
        fetchNames();
    }, [fetchNames]);

    return { records, names, postRecord };
};
