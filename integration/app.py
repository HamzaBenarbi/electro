from flask import Flask, request, jsonify
import pandas as pd
import numpy as np
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
import re
from gensim.models import Word2Vec
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.feature_extraction.text import TfidfVectorizer
import os
import logging
from difflib import get_close_matches


logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


try:
    nltk.download('punkt')
    nltk.download('stopwords')
except Exception as e:
    logger.error(f"Failed to download NLTK resources: {e}")
    exit()

app = Flask(__name__)

csv_path = r'C:\ecommerce\ecommerce.products.csv'
if not os.path.exists(csv_path):
    logger.error(f"CSV file not found at {csv_path}")
    exit()

try:
    df_products = pd.read_csv(csv_path, encoding='utf-8')
    logger.info("CSV file (products) loaded successfully")
except Exception as e:
    logger.error(f"Error loading products CSV: {e}")
    exit()


reviews_path = r"C:\reviews\reviews_dataset.csv"
if not os.path.exists(reviews_path):
    logger.error(f"CSV file (reviews) not found at {reviews_path}")
    exit()

try:
    df_reviews = pd.read_csv(reviews_path, encoding='utf-8')
    logger.info("CSV file (reviews) loaded successfully")
except Exception as e:
    logger.error(f"Error loading reviews CSV: {e}")
    exit()
Train Word2Vec model and save 
df_products['rating'] = df_products['rating'].fillna(0.0)
df_products['price'] = df_products['price'].fillna(0.0)
logger.info("Filled NaN values in 'rating' and 'price' with 0.0")


df_products = df_products.drop_duplicates(subset=['name'], keep='first')
logger.info("Duplicates removed from dataset")


stop_words = set(stopwords.words('english'))

def preprocess_text(text):
    if pd.isna(text):
        return []
    text = str(text).lower()
    text = re.sub(r'[^a-z0-9]', ' ', text)  
    tokens = word_tokenize(text)
    tokens = [word for word in tokens if word not in stop_words and len(word) > 1]
    return tokens


df_products['tokens'] = df_products['name'].apply(preprocess_text)
logger.info("Text preprocessing completed")


model_path = "word2vec_smartphones.model"
if os.path.exists(model_path):
    model = Word2Vec.load(model_path)
    logger.info("Loaded existing Word2Vec model from disk")
else:
    sentences = df_products['tokens'].tolist()
    model = Word2Vec(sentences, vector_size=100, window=5, min_count=2, workers=4)
    model.save(model_path)
    logger.info("Trained and saved new Word2Vec model")


def get_doc_embedding(tokens, model):
    valid_tokens = [token for token in tokens if token in model.wv]
    if not valid_tokens:
        return np.zeros(model.vector_size)
    return np.mean([model.wv[token] for token in valid_tokens], axis=0)

df_products['embedding'] = df_products['tokens'].apply(lambda x: get_doc_embedding(x, model).tolist())
logger.info("Embeddings calculated and stored in dataframe")


vectorizer = TfidfVectorizer(stop_words='english')
product_reviews = {}
user_reviews = {}


for _, row in df_reviews.iterrows():
    product_id = str(row['product_id'])
    review = str(row['review'])
    user_id = str(row['user_id'])
    product_reviews[product_id] = product_reviews.get(product_id, []) + [review]
    user_reviews[user_id] = user_reviews.get(user_id, []) + [(product_id, review)]

reviews_list = [text for texts in product_reviews.values() for text in texts]
review_matrix = vectorizer.fit_transform(reviews_list)


def search_smartphones(query, df_products, model, top_n=4):
    try:
        query_words = query.lower().split()
        corrected_query = []
        for word in query_words:
            if len(word) > 1:
                matches = get_close_matches(word, [w.lower() for w in df_products['name'].dropna()], n=1, cutoff=0.5)
                corrected_word = matches[0] if matches else word
                corrected_query.append(corrected_word)
            else:
                corrected_query.append(word)
        corrected_query = ' '.join(corrected_query)

        query_tokens = preprocess_text(corrected_query)
        query_embedding = get_doc_embedding(query_tokens, model)
        embeddings = np.stack(df_products['embedding'].values)
        similarities = cosine_similarity([query_embedding], embeddings)[0]
        top_indices = similarities.argsort()[-top_n:][::-1]
        results = df_products.iloc[top_indices][['product_id', 'name', 'imagePath', 'price', 'category', 'rating']].to_dict(orient='records')

      
        logger.info(f"Query: '{query}', Corrected: '{corrected_query}', Top similarities: {similarities[top_indices]}")
        logger.info(f"Results: {results}")

        return results
    except Exception as e:
        logger.error(f"Error in search_smartphones: {e}")
        return []

@app.route('/api/search', methods=['GET'])
def smart_search():
    query = request.args.get('query', '')
    if not query:
        return jsonify({"error": "Query parameter is required"}), 400
    results = search_smartphones(query, df_products, model)
    return jsonify(results)


def get_recommendations(user_id, df_products, n_recommendations=5):
    try:
        if user_id not in user_reviews:
            return {"error": f"Utilisateur {user_id} non trouvé"}

        user_reviews_list = [review[1] for review in user_reviews.get(user_id, [])]
        if not user_reviews_list:
            return {"error": "Aucune review disponible pour cet utilisateur"}

        user_review_vector = vectorizer.transform(user_reviews_list)
        similarities = cosine_similarity(user_review_vector, review_matrix)

        product_scores = {}
        idx = 0
        for product_id, reviews in product_reviews.items():
            for _ in reviews:
                product_scores[product_id] = product_scores.get(product_id, 0) + similarities[0][idx]
                idx += 1

        for product_id in product_scores:
            product_scores[product_id] /= len(product_reviews[product_id])

        rated_products = [prod[0] for prod in user_reviews.get(user_id, [])]
        for product_id in rated_products:
            product_scores[product_id] = -1

        recommendations = sorted(product_scores.items(), key=lambda x: x[1], reverse=True)
        top_recommendations = [(prod_id, score) for prod_id, score in recommendations[:n_recommendations] if score >= 0]

        
        result = []
        for prod_id, score in top_recommendations:
            matching_products = df_products[df_products['product_id'] == prod_id]
            if not matching_products.empty:
                product_info = matching_products.iloc[0].to_dict()
                result.append({
                    "product_id": prod_id,
                    "name": product_info.get('name', ''),
                    "imagePath": product_info.get('imagePath', ''),
                    "price": product_info.get('price', 0.0),
                    "category": product_info.get('category', ''),
                    "rating": product_info.get('rating', 0.0)
                })
            else:
                logger.warning(f"Product ID {prod_id} not found in df_products")

        logger.info(f"Recommendations for user {user_id} generated with {len(result)} results")
        return result
    except Exception as e:
        logger.error(f"Error in get_recommendations: {e}")
        return {"error": str(e)}

@app.route('/api/recommendations', methods=['GET'])
def get_user_recommendations():
    user_id = request.args.get('user_id', '')
    if not user_id:
        return jsonify({"error": "User ID parameter is required"}), 400
    recommendations = get_recommendations(user_id, df_products)
    return jsonify(recommendations)

if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)