import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Quote } from "../../types";

export const quotesApi = createApi({
  reducerPath: "quotesApi",
  baseQuery: fetchBaseQuery({
    baseUrl: "https://dummyjson.com/",
  }),
  tagTypes: ["Quote"],
  endpoints: (builder) => ({
    getRandomQuote: builder.query<Quote, void>({
      query: () => "quotes/random",
      providesTags: ["Quote"],
    }),

    getQuotes: builder.query<{ quotes: Quote[] }, { limit?: number }>({
      query: ({ limit = 10 } = {}) => `quotes?limit=${limit}`,
      providesTags: ["Quote"],
    }),
  }),
});

export const { useGetRandomQuoteQuery, useGetQuotesQuery } = quotesApi;
