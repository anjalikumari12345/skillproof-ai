// Skill taxonomy: how each skill is recognised in text and on GitHub, the
// questions that assess it, and what to do when it is a gap.
//
// aliases   regular-expression fragments matched case-insensitively on word boundaries
//           (prefix "CS:" makes one case-sensitive, e.g. "CS:Excel" must not match the verb "excel")
// gh        GitHub repository languages and topic/keyword hints that count as evidence
// questions multiple choice ({q, options, answer}) or typed ({q, accept})
// learn     three steps of a learning plan;  proof: a task that produces evidence

const mc = (q, options, answer, why) => ({ q, options, answer, why });
const typed = (q, accept, why) => ({ q, accept, why });

export const SKILLS = [
  { id: "python", name: "Python", cat: "Languages", weeks: 3,
    aliases: ["python", "python3"], gh: { languages: ["Python", "Jupyter Notebook"] },
    questions: [
      mc("What does [x * x for x in range(4)] produce?", ["[0, 1, 4, 9]", "[1, 4, 9, 16]", "[0, 1, 2, 3]", "An error"], 0, "range(4) is 0 to 3, and each value is squared."),
      mc("Which of these Python types is immutable?", ["list", "dict", "tuple", "set"], 2, "A tuple cannot be changed after it is created."),
      typed("What does print(len({1, 2, 2, 3})) print?", ["3"], "A set keeps unique values: {1, 2, 3}."),
    ],
    learn: ["Core syntax: data types, loops, functions, comprehensions", "Files, exceptions, modules and virtual environments", "Write and test a small command-line tool with pytest"],
    proof: "Build a command-line tool that reads a CSV file and prints a summary, with at least five pytest tests. Publish it on GitHub with a README." },

  { id: "sql", name: "SQL", cat: "Data", weeks: 2,
    aliases: ["sql", "mysql", "postgres(?:ql)?", "sqlite", "relational databases?"], gh: { languages: ["PLpgSQL", "TSQL"], topics: ["sql", "postgres", "mysql", "sqlite"] },
    questions: [
      mc("Which clause filters groups after aggregation?", ["WHERE", "HAVING", "ORDER BY", "DISTINCT"], 1, "WHERE filters rows before grouping; HAVING filters groups."),
      mc("An INNER JOIN returns…", ["all rows from the left table", "all rows from both tables", "only rows with a match in both tables", "only rows without a match"], 2, "Unmatched rows from either side are dropped."),
      mc("Which statement removes every row but keeps the table itself?", ["DROP TABLE", "TRUNCATE TABLE", "DELETE DATABASE", "ALTER TABLE"], 1, "DROP removes the table; TRUNCATE empties it."),
    ],
    learn: ["SELECT, WHERE, ORDER BY, and aggregate functions with GROUP BY", "Joins, subqueries and common table expressions", "Design a small schema with keys and indexes, and query it"],
    proof: "Design a 4-table schema for a real scenario, load sample data, and write 10 queries including joins and aggregates. Publish the SQL and results on GitHub." },

  { id: "git", name: "Git and GitHub", cat: "Tools", weeks: 1,
    aliases: ["git", "github", "gitlab", "version control"], gh: { always: true },
    questions: [
      mc("What does git commit do?", ["Uploads changes to GitHub", "Records the staged changes in the local repository", "Downloads changes from the remote", "Creates a new branch"], 1, "Commits are local until they are pushed."),
      mc("Which command creates a new branch and switches to it?", ["git branch -d name", "git switch -c name", "git merge name", "git clone name"], 1, "git switch -c (or git checkout -b) creates and switches."),
      mc("git pull is equivalent to…", ["git fetch followed by git merge", "git add followed by git commit", "git push followed by git fetch", "git clone followed by git init"], 0, "It fetches remote changes and merges them into the current branch."),
    ],
    learn: ["Commits, branches and merging on a local repository", "Remotes, pull requests and resolving a merge conflict", "Write clear commit messages and a useful README"],
    proof: "Take one of your projects through a feature branch and a pull request with a meaningful description, and link the merged pull request." },

  { id: "ml", name: "Machine Learning", cat: "AI and ML", weeks: 6,
    aliases: ["machine learning", "ml", "supervised learning", "classification", "regression"], gh: { topics: ["machine-learning", "ml", "classification", "regression"] },
    questions: [
      mc("A model scores 99% on training data and 62% on new data. This is…", ["underfitting", "overfitting", "data leakage in the test set", "a good result"], 1, "It learned the training data too closely and does not generalise."),
      mc("For a dataset where 95% of rows are one class, which metric is more informative than accuracy?", ["F1 score", "Mean squared error", "R-squared", "Number of epochs"], 0, "Accuracy is misleading on imbalanced data; F1 balances precision and recall."),
      mc("Why use k-fold cross-validation?", ["To make training faster", "To get a more reliable estimate of performance on unseen data", "To increase the size of the dataset", "To remove the need for a test set"], 1, "Every row is used for validation once, which reduces the luck of a single split."),
    ],
    learn: ["Train/test split, baselines, and the main metrics", "Linear and logistic regression, trees, and random forests", "A full project: clean data, compare models, report honest results"],
    proof: "Train two models on a public dataset, compare them against a simple baseline with cross-validation, and write up the results including what did not work." },

  { id: "dl", name: "Deep Learning", cat: "AI and ML", weeks: 6,
    aliases: ["deep learning", "neural networks?", "cnn", "rnn", "lstm", "transformers?"], gh: { topics: ["deep-learning", "neural-network", "cnn", "transformer"] },
    questions: [
      mc("Why do neural networks need activation functions?", ["To make training slower and safer", "To add non-linearity so the network can learn complex patterns", "To reduce the number of weights", "To convert text to numbers"], 1, "Without them, stacked layers collapse into one linear function."),
      mc("Backpropagation computes…", ["the gradient of the loss with respect to each weight", "the accuracy on the test set", "the best learning rate", "the number of layers needed"], 0, "Those gradients are what the optimiser uses to update weights."),
      mc("What does dropout do during training?", ["Removes rows with missing values", "Randomly switches off some units to reduce overfitting", "Stops training early", "Lowers the learning rate"], 1, "The network cannot rely on any single unit."),
    ],
    learn: ["Neurons, layers, loss functions and gradient descent", "Build and train a small network; read loss curves", "CNNs for images or transformers for text, with transfer learning"],
    proof: "Train a small neural network on a public dataset, show the training and validation curves, and explain one change that improved it." },

  { id: "nlp", name: "NLP", cat: "AI and ML", weeks: 4,
    aliases: ["nlp", "natural language processing", "text classification", "spacy", "nltk", "sentiment analysis", "tf-?idf"], gh: { topics: ["nlp", "natural-language-processing", "text-classification", "spacy", "nltk"] },
    questions: [
      mc("Tokenisation is…", ["translating text to another language", "splitting text into units such as words or sub-words", "removing all punctuation", "correcting spelling"], 1, "Models work on tokens, not raw strings."),
      mc("TF-IDF gives the highest weight to a word that is…", ["frequent in every document", "frequent in one document and rare in the others", "rare everywhere", "longest"], 1, "Such words distinguish a document from the rest."),
      mc("In a good word-embedding space, words with similar meaning have…", ["the same length", "vectors that are close together", "opposite vectors", "identical spellings"], 1, "Similarity in meaning becomes closeness in the vector space."),
    ],
    learn: ["Text cleaning, tokenisation and TF-IDF", "Text classification with a simple model and a proper evaluation", "Embeddings and transformer-based models"],
    proof: "Build a text classifier on a public dataset, report precision and recall per class, and show five mistakes it makes." },

  { id: "llm", name: "LLMs", cat: "AI and ML", weeks: 3,
    aliases: ["llms?", "large language models?", "gpt(?:-?\\d\\w*)?", "claude", "gemini", "openai", "anthropic", "generative ai", "gen ?ai"], gh: { topics: ["llm", "openai", "anthropic", "generative-ai", "gpt"] },
    questions: [
      mc("At its core, a large language model is trained to…", ["look up answers in a database", "predict the next token given the previous ones", "translate between programming languages", "compress files"], 1, "Everything else it does comes from next-token prediction."),
      mc("A model's context window is…", ["the screen it is displayed on", "the maximum amount of text (in tokens) it can take into account at once", "the date its training data ends", "its number of parameters"], 1, "Input beyond the window cannot be seen by the model."),
      mc("When a model states something false in a fluent, confident way, this is called…", ["overfitting", "tokenisation", "hallucination", "quantisation"], 2, "Fluency is not evidence of correctness."),
    ],
    learn: ["How LLMs work: tokens, context window, sampling", "Call a model through an API with a system prompt and structured output", "Failure modes: hallucination, prompt injection, cost and latency"],
    proof: "Build a small application that calls an LLM API for one clear job, handles errors, and documents three cases where the model fails." },

  { id: "prompt", name: "Prompt Engineering", cat: "AI and ML", weeks: 2,
    aliases: ["prompt engineering", "prompt design", "prompting", "few-?shot", "system prompts?"], gh: { topics: ["prompt-engineering", "prompts"] },
    questions: [
      mc("Few-shot prompting means…", ["sending very short prompts", "including a few examples of the task in the prompt", "limiting the model to a few tokens", "asking the same question several times"], 1, "Examples show the model the pattern you want."),
      mc("Which is the most reliable way to get output your code can parse?", ["Ask politely", "Specify the exact format or schema and use structured output where the API offers it", "Use a higher temperature", "Make the prompt shorter"], 1, "A stated schema, enforced by the API where possible, removes guesswork."),
      mc("Lowering the temperature makes output…", ["longer", "more random", "more deterministic", "faster"], 2, "Lower temperature concentrates probability on the most likely tokens."),
    ],
    learn: ["Clear instructions, context and the reason behind a request", "Examples, output formats and prompt structure", "Test prompts against a set of cases, not one example"],
    proof: "Write a prompt for a real task, test it on 20 inputs, and document what you changed and why, with before and after results." },

  { id: "rag", name: "RAG", cat: "AI and ML", weeks: 3,
    aliases: ["rag", "retrieval[- ]augmented(?: generation)?", "vector (?:db|database|store)s?", "embedding (?:search|models?)", "faiss", "pinecone", "chroma(?:db)?", "semantic search"], gh: { topics: ["rag", "retrieval-augmented-generation", "vector-database", "embeddings", "faiss", "semantic-search"] },
    questions: [
      mc("Retrieval-augmented generation works by…", ["retraining the model on new documents", "finding relevant documents at question time and giving them to the model", "making the model larger", "caching previous answers"], 1, "The model answers from retrieved text, without retraining."),
      mc("Why are documents split into chunks before indexing?", ["So retrieval returns focused passages that fit in the prompt", "To make the files smaller on disk", "Because models cannot read punctuation", "To hide the source"], 0, "A whole document is too coarse and often too long."),
      mc("Similarity between two embedding vectors is most commonly measured with…", ["cosine similarity", "string length", "alphabetical order", "file size"], 0, "It compares direction, which reflects meaning."),
    ],
    learn: ["Chunking, embeddings and similarity search", "Build a question-answering pipeline over your own documents", "Measure retrieval quality and groundedness of answers"],
    proof: "Build a question-answering system over a set of documents, with a test set that reports whether the right passage was retrieved." },

  { id: "agents", name: "AI Agents", cat: "AI and ML", weeks: 4,
    aliases: ["ai agents?", "llm agents?", "autonomous agents?", "multi-?agent", "agentic(?: ai)?", "tool (?:use|calling)", "function calling", "langgraph", "langchain", "autogen", "crewai", "mcp"], gh: { topics: ["agents", "ai-agents", "agentic-ai", "langgraph", "langchain", "tool-use", "mcp"] },
    questions: [
      mc("What distinguishes an agent from a single model call?", ["It uses a bigger model", "The model decides which tools to call, over several steps, until the task is done", "It always answers faster", "It needs no prompt"], 1, "The control flow is chosen by the model, not fixed in code."),
      mc("After the model requests a tool call, the application must…", ["ignore it", "run the tool and send the result back to the model", "ask the user to run it", "restart the conversation"], 1, "The model cannot run tools itself; it only requests them."),
      mc("Why give an agent a step limit and a time limit?", ["To make its answers shorter", "To stop runaway loops and uncontrolled cost", "Because models cannot count", "To improve accuracy"], 1, "An agent that keeps calling tools will keep spending until something stops it."),
    ],
    learn: ["Tool definitions and the request-execute-return loop", "Build an agent with two or three tools and guard its limits", "Evaluate the agent on a fixed set of tasks and log its steps"],
    proof: "Build an agent with at least two tools, and a test set of 15 tasks that checks both its answers and the tools it called." },

  { id: "eval", name: "Model Evaluation", cat: "AI and ML", weeks: 3,
    aliases: ["(?:model|llm|agent) evaluation", "evaluation", "evals?", "benchmark(?:s|ing)?", "rubrics?", "llm[- ]as[- ]a?[- ]?judge", "red[- ]?teaming"], gh: { topics: ["evaluation", "evals", "benchmark", "llm-evaluation"] },
    questions: [
      mc("Why keep a test set that is never used during development?", ["To train faster", "To get an honest estimate of performance on data the system has not been tuned to", "To have a backup of the data", "It is not needed"], 1, "Results on data you tuned against are optimistic."),
      mc("What is the main risk of using an LLM as a judge?", ["It is always too strict", "It can be inconsistent or wrong, so it needs a clear rubric and human spot-checks", "It cannot read text", "It is free"], 1, "A judge is a model too; its verdicts need checking."),
      mc("A benchmark check passes when the agent does nothing at all. This means…", ["the agent is efficient", "the check is invalid and the score cannot be trusted", "the task is easy", "nothing"], 1, "A do-nothing baseline must score zero."),
    ],
    learn: ["Metrics, baselines and held-out test sets", "Write a rubric and grade model outputs consistently", "Validate the evaluation itself with baseline and adversarial cases"],
    proof: "Create an evaluation set of at least 30 cases for a model task, with a baseline, a written rubric, and an analysis of failures." },

  { id: "cv", name: "Computer Vision", cat: "AI and ML", weeks: 4,
    aliases: ["computer vision", "image processing", "opencv", "cv2", "mediapipe", "object detection", "yolo"], gh: { topics: ["computer-vision", "opencv", "image-processing", "object-detection", "mediapipe"] },
    questions: [
      mc("A convolution layer…", ["sorts pixels by brightness", "slides small filters over the image to detect local patterns", "compresses the image file", "converts images to text"], 1, "Filters respond to edges, textures and shapes."),
      mc("CLAHE is used to…", ["detect faces", "improve local contrast while limiting noise amplification", "resize images", "remove colour"], 1, "It equalises contrast in small tiles with a clip limit."),
      mc("Canny is a well-known…", ["edge detector", "image file format", "colour space", "neural network"], 0, "It finds thin, connected edges using two thresholds."),
    ],
    learn: ["Images as arrays: colour spaces, filtering, thresholds", "Edges, contours and morphology with OpenCV", "A full pipeline measured against ground truth"],
    proof: "Build an image or video pipeline with OpenCV, measure it against labelled examples, and show what each step contributes." },

  { id: "pandas", name: "Pandas", cat: "Data", weeks: 2,
    aliases: ["pandas", "dataframes?"], gh: { topics: ["pandas"] },
    questions: [
      mc("What is the difference between df.loc and df.iloc?", ["loc is faster", "loc selects by label, iloc by integer position", "iloc works only on columns", "There is none"], 1, "Labels versus positions."),
      mc("To get the mean of 'price' for each 'city' you write…", ["df.sort('city').mean()", "df.groupby('city')['price'].mean()", "df['city'].mean('price')", "df.mean('city', 'price')"], 1, "Group, select the column, then aggregate."),
      mc("df.isna().sum() returns…", ["the total of all numbers", "the number of missing values in each column", "the number of rows", "rows without missing values"], 1, "isna marks missing cells and sum counts them per column."),
    ],
    learn: ["Loading, selecting and filtering data", "Grouping, joining and reshaping", "Clean a messy real dataset end to end"],
    proof: "Clean and analyse a messy public dataset in a notebook, and state three findings with the code that supports them." },

  { id: "numpy", name: "NumPy", cat: "Data", weeks: 1,
    aliases: ["numpy"], gh: { topics: ["numpy"] },
    questions: [
      typed("What is the shape of np.zeros((2, 3)).T ? Answer like (a, b).", ["(3, 2)", "(3,2)", "3,2", "3 2", "3x2"], ".T swaps the two axes."),
      mc("Broadcasting lets NumPy…", ["send arrays over a network", "combine arrays of different but compatible shapes without copying data in a loop", "print arrays faster", "sort arrays"], 1, "A smaller array is stretched across the larger one."),
      mc("Why are NumPy operations faster than Python loops?", ["They use more memory", "They run in compiled code over contiguous arrays", "They skip some elements", "They use the GPU by default"], 1, "The loop happens in C, not in the Python interpreter."),
    ],
    learn: ["Arrays, shapes and indexing", "Vectorised operations and broadcasting", "Rewrite a loop-based computation as array operations"],
    proof: "Implement an algorithm (for example k-means or image filtering) with NumPy only, and time it against a pure Python version." },

  { id: "sklearn", name: "Scikit-learn", cat: "AI and ML", weeks: 2,
    aliases: ["scikit-?learn", "sklearn"], gh: { topics: ["scikit-learn", "sklearn"] },
    questions: [
      mc("A scaler should be fitted on…", ["the full dataset", "the training data only, then applied to the test data", "the test data only", "each row separately"], 1, "Fitting on test data leaks information into training."),
      mc("train_test_split is used to…", ["train two models", "hold out part of the data for evaluating the model", "split columns", "remove outliers"], 1, "The held-out part estimates performance on unseen data."),
      mc("What is the main benefit of a Pipeline?", ["It makes models more accurate", "Preprocessing and model are applied together, the same way in every fold", "It downloads data", "It draws charts"], 1, "It prevents leakage and keeps training and prediction consistent."),
    ],
    learn: ["The fit / predict interface and train/test split", "Pipelines, cross-validation and metrics", "Hyperparameter search without leaking the test set"],
    proof: "Build a Pipeline with preprocessing and a model, tune it with cross-validation, and report results on a test set used once." },

  { id: "pytorch", name: "PyTorch", cat: "AI and ML", weeks: 4,
    aliases: ["pytorch", "torch"], gh: { topics: ["pytorch", "torch"] },
    questions: [
      mc("What does loss.backward() do?", ["Updates the weights", "Computes gradients of the loss for every parameter", "Resets the model", "Loads the previous batch"], 1, "The optimiser's step() then uses those gradients."),
      mc("Why call optimizer.zero_grad() each iteration?", ["Gradients accumulate by default and must be cleared", "To set weights to zero", "To free GPU memory", "It is optional decoration"], 0, "Otherwise gradients from earlier batches add up."),
      mc("torch.no_grad() is used to…", ["train faster", "turn off gradient tracking, for example during evaluation", "delete the model", "shuffle data"], 1, "It saves memory and time when no gradients are needed."),
    ],
    learn: ["Tensors, autograd and a training loop written by hand", "Datasets, DataLoaders and nn.Module", "Train, evaluate and save a model"],
    proof: "Write a complete PyTorch training loop for a small model, with a validation step and saved checkpoints." },

  { id: "tensorflow", name: "TensorFlow / Keras", cat: "AI and ML", weeks: 4,
    aliases: ["tensorflow", "keras", "tf"], gh: { topics: ["tensorflow", "keras"] },
    questions: [
      mc("In Keras, model.compile() sets…", ["the training data", "the optimiser, loss and metrics", "the number of epochs", "the file name"], 1, "It configures how the model will be trained."),
      mc("One epoch is…", ["one weight update", "one full pass over the training data", "one layer", "one prediction"], 1, "An epoch contains many batches."),
      mc("A validation split during fit() is used to…", ["increase the training data", "monitor performance on data the model is not trained on", "speed up training", "save the model"], 1, "It shows whether the model is overfitting."),
    ],
    learn: ["Sequential and functional models in Keras", "Training, callbacks and reading learning curves", "Save, load and serve a model"],
    proof: "Train a Keras model with early stopping on a public dataset and publish the notebook with learning curves." },

  { id: "fastapi", name: "FastAPI", cat: "Backend", weeks: 2,
    aliases: ["fastapi", "fast api"], gh: { topics: ["fastapi"] },
    questions: [
      mc("How does FastAPI validate request bodies?", ["With Pydantic models and type hints", "It does not validate", "With regular expressions you must write", "With a database"], 0, "Declared types become validation and documentation."),
      mc("Where is the automatic interactive documentation served by default?", ["/admin", "/docs", "/help", "/api"], 1, "Swagger UI is at /docs."),
      mc("Why declare an endpoint with async def?", ["It is required", "It lets the server handle other requests while this one waits on I/O", "It makes Python code compile", "It disables validation"], 1, "Waiting on a database or network call does not block the event loop."),
    ],
    learn: ["Routes, path and query parameters, request models", "Dependency injection, errors and status codes", "Tests with the test client and a simple deployment"],
    proof: "Build a FastAPI service with at least four endpoints, input validation and tests, and publish it with a README." },

  { id: "flask", name: "Flask", cat: "Backend", weeks: 2,
    aliases: ["flask"], gh: { topics: ["flask"] },
    questions: [
      mc("What does @app.route('/items') do?", ["Starts the server", "Maps the URL /items to the function below it", "Creates a database table", "Imports a module"], 1, "The decorator registers the function as the handler."),
      mc("How do you read a JSON request body in Flask?", ["request.get_json()", "request.body()", "flask.json()", "input()"], 0, "It parses the body into Python objects."),
      mc("Which status code should a successful 'create' request return?", ["200", "201", "404", "500"], 1, "201 means Created."),
    ],
    learn: ["Routes, requests and JSON responses", "Blueprints, error handling and configuration", "Testing with the test client"],
    proof: "Build a small Flask API with validation, proper status codes and tests." },

  { id: "rest", name: "REST APIs", cat: "Backend", weeks: 2,
    aliases: ["rest(?:ful)?(?: apis?)?", "api (?:design|development)", "web apis?"], gh: { topics: ["rest-api", "api", "restful-api"] },
    questions: [
      mc("A GET request should…", ["create a record", "read data without changing it", "delete data", "upload a file"], 1, "GET is safe and repeatable."),
      mc("HTTP status 404 means…", ["the server crashed", "the resource was not found", "the request succeeded", "authentication is required"], 1, "The server could not find what was asked for."),
      mc("REST APIs are 'stateless'. This means…", ["they store nothing", "each request carries everything the server needs to handle it", "they have no database", "they cannot be cached"], 1, "The server keeps no client session between requests."),
    ],
    learn: ["HTTP methods, status codes and JSON", "Designing resources, errors and pagination", "Authentication basics and documenting an API"],
    proof: "Design and document a REST API for a small domain, implement it, and include example requests and responses." },

  { id: "react", name: "React", cat: "Frontend", weeks: 4,
    aliases: ["react(?:\\.?js)?", "next\\.?js"], gh: { topics: ["react", "reactjs", "nextjs"] },
    questions: [
      mc("What causes a React component to re-render?", ["Any click on the page", "A change in its state or props", "A timer every second", "Saving the file"], 1, "Rendering follows data changes."),
      mc("Props are…", ["data passed from parent to child, read-only in the child", "global variables", "CSS classes", "private state"], 0, "A child must not modify its props."),
      mc("useEffect is for…", ["declaring state", "running side effects such as fetching data after render", "styling", "routing"], 1, "It runs after rendering, controlled by its dependency list."),
    ],
    learn: ["Components, props and state", "Effects, forms and fetching data", "Build and deploy a small multi-page app"],
    proof: "Build a React app that fetches data from an API, handles loading and error states, and is deployed online." },

  { id: "javascript", name: "JavaScript", cat: "Languages", weeks: 3,
    aliases: ["javascript", "js", "typescript", "es6"], gh: { languages: ["JavaScript", "TypeScript"] },
    questions: [
      mc("What is the difference between == and ===?", ["None", "=== compares without converting types", "== is faster", "=== works only on numbers"], 1, "== converts types before comparing."),
      typed("What does typeof null return? Answer with one word.", ["object", "\"object\"", "'object'"], "A long-standing quirk of the language."),
      mc("Inside an async function, await…", ["pauses that function until the promise settles", "blocks the whole browser", "creates a new thread", "cancels the promise"], 0, "Other code keeps running in the meantime."),
    ],
    learn: ["Variables, functions, arrays and objects", "Promises, async/await and fetch", "DOM manipulation and modules"],
    proof: "Build an interactive page in plain JavaScript that fetches data from a public API and handles errors." },

  { id: "htmlcss", name: "HTML and CSS", cat: "Frontend", weeks: 2,
    aliases: ["html5?", "css3?", "tailwind(?: ?css)?", "bootstrap", "responsive design"], gh: { languages: ["HTML", "CSS", "SCSS"] },
    questions: [
      mc("Which element is the semantic choice for a site's main navigation links?", ["<div>", "<nav>", "<span>", "<b>"], 1, "Semantic elements tell browsers and assistive tools what a region is."),
      mc("In flexbox, justify-content aligns items along…", ["the main axis", "the cross axis", "the z-axis", "the page margin"], 0, "align-items handles the cross axis."),
      mc("What is the alt attribute on an image for?", ["Its file size", "A text alternative for people who cannot see the image", "Its border colour", "Its link"], 1, "Screen readers read it aloud."),
    ],
    learn: ["Semantic HTML and forms", "Layout with flexbox and grid", "Responsive design and accessibility basics"],
    proof: "Build a responsive, accessible page from a design, tested at phone and desktop widths." },

  { id: "docker", name: "Docker", cat: "Tools", weeks: 2,
    aliases: ["docker", "containers?", "containeri[sz]ation", "docker compose", "kubernetes", "k8s"], gh: { languages: ["Dockerfile"], topics: ["docker", "kubernetes"] },
    questions: [
      mc("What is the relationship between an image and a container?", ["They are the same", "A container is a running instance of an image", "An image runs inside a container", "A container builds images"], 1, "The image is the template; the container is the process."),
      mc("In a Dockerfile, RUN executes…", ["when the image is built", "every time the container starts", "only on the host", "never"], 0, "CMD and ENTRYPOINT are what run at start."),
      mc("docker run -p 8080:80 means…", ["container port 8080 maps to host port 80", "host port 8080 maps to container port 80", "run 8080 containers", "limit memory to 80 MB"], 1, "The order is host:container."),
    ],
    learn: ["Images, containers and the Dockerfile", "Volumes, ports and environment variables", "Compose a multi-service application"],
    proof: "Containerise one of your applications with a Dockerfile and document how to build and run it." },

  { id: "linux", name: "Linux and Shell", cat: "Tools", weeks: 2,
    aliases: ["linux", "bash", "shell(?: scripting)?", "unix", "command[- ]line", "terminal"], gh: { languages: ["Shell"] },
    questions: [
      mc("grep is used to…", ["search text for lines matching a pattern", "change file permissions", "compress files", "list processes"], 0, "It prints the lines that match."),
      mc("chmod +x script.sh…", ["deletes the file", "makes the file executable", "hides the file", "copies the file"], 1, "It adds the execute permission."),
      mc("In cat log.txt | sort, the | symbol…", ["writes to a file", "sends the output of the first command to the input of the second", "runs both in the background", "comments out the rest"], 1, "That is a pipe."),
    ],
    learn: ["Files, permissions and navigating the filesystem", "Pipes, redirection and text tools (grep, sed, awk)", "Write a shell script with arguments and error handling"],
    proof: "Write a shell script that automates a real task, handles bad input, and is documented in a README." },

  { id: "stats", name: "Statistics", cat: "Data", weeks: 3,
    aliases: ["statistics", "statistical analysis", "probability", "hypothesis testing", "a/b testing"], gh: { topics: ["statistics"] },
    questions: [
      mc("Which measure is least affected by extreme values?", ["Mean", "Median", "Range", "Sum"], 1, "The median depends on order, not magnitude."),
      mc("A p-value is…", ["the probability the hypothesis is true", "the probability of results at least this extreme if the null hypothesis were true", "the size of the effect", "the sample size"], 1, "It is computed assuming the null hypothesis."),
      mc("Two variables are strongly correlated. This shows that…", ["one causes the other", "they move together, which alone does not prove causation", "they are identical", "the data is wrong"], 1, "A third factor may drive both."),
    ],
    learn: ["Descriptive statistics and distributions", "Sampling, confidence intervals and hypothesis tests", "Design and analyse a simple A/B test"],
    proof: "Analyse a public dataset with a clearly stated hypothesis, an appropriate test, and a plain-language conclusion." },

  { id: "dataviz", name: "Data Analysis and Visualisation", cat: "Data", weeks: 2,
    aliases: ["data analysis", "data analytics", "data visuali[sz]ation", "matplotlib", "seaborn", "power ?bi", "tableau", "CS:Excel", "eda"], gh: { topics: ["data-analysis", "data-visualization", "matplotlib", "seaborn", "dashboard", "eda"] },
    questions: [
      mc("Which chart shows the distribution of one numeric variable?", ["Histogram", "Pie chart", "Line chart", "Scatter plot"], 0, "It shows how values are spread across ranges."),
      mc("What is the first thing to do with a new dataset?", ["Train a model", "Inspect it: types, missing values, duplicates and odd values", "Delete outliers", "Build a dashboard"], 1, "Analysis on unchecked data cannot be trusted."),
      mc("To compare totals across a few categories, the clearest choice is usually a…", ["bar chart", "3D pie chart", "radar chart", "word cloud"], 0, "Lengths on a common scale are easy to compare."),
    ],
    learn: ["Exploratory analysis: summaries and distributions", "Choosing the right chart and labelling it", "Present findings as a short report or dashboard"],
    proof: "Produce a short analysis of a public dataset with four well-labelled charts and a one-page summary of findings." },

  { id: "mongodb", name: "MongoDB", cat: "Data", weeks: 2,
    aliases: ["mongodb", "mongo", "nosql", "firebase", "firestore"], gh: { topics: ["mongodb", "nosql", "firebase"] },
    questions: [
      mc("MongoDB stores data as…", ["rows in tables", "JSON-like documents in collections", "plain text files", "key-value pairs only"], 1, "Documents can have nested fields and differing shapes."),
      mc("Which query finds documents where age is greater than 18?", ["find({age: {$gt: 18}})", "find(age > 18)", "select * where age > 18", "find({age: '>18'})"], 0, "$gt is the greater-than operator."),
      mc("Adding an index…", ["speeds up matching queries at the cost of extra storage and slower writes", "deletes duplicates", "encrypts the data", "always slows queries"], 0, "An index must be updated on every write."),
    ],
    learn: ["Documents, collections and CRUD operations", "Query operators and aggregation", "Schema design and indexes"],
    proof: "Model a small application's data in MongoDB and write the queries its main screens need." },

  { id: "node", name: "Node.js", cat: "Backend", weeks: 3,
    aliases: ["node(?:\\.?js)?", "express(?:\\.?js)?"], gh: { topics: ["nodejs", "node", "express", "expressjs"] },
    questions: [
      mc("Node.js handles many connections efficiently because of…", ["one thread per request", "a non-blocking event loop", "a faster CPU", "compiled code"], 1, "I/O does not block the single main thread."),
      mc("npm install reads its dependency list from…", ["package.json", "index.html", "README.md", "node.exe"], 0, "It then writes them to node_modules."),
      mc("An Express middleware function receives…", ["(req, res, next)", "(input, output)", "(a, b)", "nothing"], 0, "Calling next() passes control onward."),
    ],
    learn: ["Modules, npm and asynchronous code", "Build an API with Express and middleware", "Validation, errors and tests"],
    proof: "Build an Express API with validation, error handling and tests." },

  { id: "java", name: "Java", cat: "Languages", weeks: 4,
    aliases: ["java", "spring(?: boot)?"], gh: { languages: ["Java", "Kotlin"] },
    questions: [
      mc("Why can the same compiled Java program run on different operating systems?", ["It is interpreted from source each time", "It compiles to bytecode that the JVM on each system runs", "It contains code for every system", "It runs in the browser"], 1, "Write once, run anywhere."),
      mc("Method overriding is…", ["two methods with the same name and different parameters in one class", "a subclass providing its own version of a method of its parent", "calling a method twice", "hiding a variable"], 1, "The first option describes overloading."),
      mc("A variable declared final…", ["cannot be reassigned after it is initialised", "is always public", "is deleted after use", "must be a number"], 0, "The reference is fixed."),
    ],
    learn: ["Classes, objects and the four pillars of OOP", "Collections, exceptions and generics", "Build a small application with unit tests"],
    proof: "Build a small Java application that uses inheritance and collections sensibly, with JUnit tests." },

  { id: "dsa", name: "Data Structures and Algorithms", cat: "Fundamentals", weeks: 6,
    aliases: ["data structures?", "algorithms?", "dsa", "problem[- ]solving", "leetcode"], gh: { topics: ["algorithms", "data-structures", "dsa", "leetcode"] },
    questions: [
      mc("Binary search on a sorted list of n items takes…", ["O(n)", "O(log n)", "O(n log n)", "O(1)"], 1, "It halves the search range each step."),
      mc("A stack removes items in which order?", ["First in, first out", "Last in, first out", "Random", "Sorted"], 1, "Like a pile of plates."),
      mc("Looking up a key in a hash table takes, on average…", ["O(1)", "O(n)", "O(log n)", "O(n²)"], 0, "The hash points directly to the bucket."),
    ],
    learn: ["Arrays, strings, hash maps and complexity", "Stacks, queues, trees and recursion", "Sorting, searching and common patterns"],
    proof: "Solve 30 problems across at least five topics and publish them with a note on the approach and complexity of each." },

  { id: "cloud", name: "Cloud (AWS / Azure / GCP)", cat: "Tools", weeks: 4,
    aliases: ["aws", "azure", "gcp", "google cloud", "cloud(?: computing| platforms?| deployment)?", "ec2", "s3", "aws lambda"], gh: { topics: ["aws", "azure", "gcp", "cloud"] },
    questions: [
      mc("Amazon S3 is…", ["a virtual server", "object storage for files", "a relational database", "a code editor"], 1, "It stores objects in buckets."),
      mc("Amazon EC2 provides…", ["virtual servers you can configure and run", "email", "a CDN only", "DNS only"], 0, "Compute capacity on demand."),
      mc("IAM is used to…", ["store images", "control who can access which resources", "monitor CPU", "send notifications"], 1, "Identity and Access Management."),
    ],
    learn: ["Core services: compute, storage, networking, identity", "Deploy an application and configure access safely", "Costs, monitoring and clean-up"],
    proof: "Deploy one of your applications to a cloud provider and document the architecture, cost and how to tear it down." },

  { id: "testing", name: "Testing", cat: "Fundamentals", weeks: 2,
    aliases: ["testing", "(?:unit|integration|automated|writing) tests?", "pytest", "junit", "jest", "tdd", "test automation"], gh: { topics: ["testing", "pytest", "unit-testing", "tdd"] },
    questions: [
      mc("A unit test checks…", ["the whole system from the user's view", "one small piece of code in isolation", "server load", "the design"], 1, "It should be fast and focused."),
      mc("By default, pytest collects…", ["every function in every file", "functions named test_* in files named test_*.py or *_test.py", "only classes", "only files in /bin"], 1, "Naming is how it discovers tests."),
      mc("A regression test exists to…", ["measure speed", "make sure a bug that was fixed does not come back", "test new hardware", "replace code review"], 1, "It pins down behaviour that once broke."),
    ],
    learn: ["Writing unit tests and what makes a good one", "Fixtures, parametrised tests and mocking", "Test a real project and measure what the tests cover"],
    proof: "Add a meaningful test suite to one of your projects, including edge cases and at least one test for a bug you found." },

  { id: "cicd", name: "CI/CD", cat: "Tools", weeks: 2,
    aliases: ["ci/?cd", "continuous (?:integration|delivery|deployment)", "github actions", "jenkins", "devops", "mlops"], gh: { topics: ["ci-cd", "github-actions", "devops", "mlops"] },
    questions: [
      mc("Continuous integration means…", ["deploying once a year", "automatically building and testing every change that is pushed", "writing code in pairs", "merging without review"], 1, "Problems surface minutes after they are introduced."),
      mc("GitHub Actions workflows are defined in…", [".github/workflows/*.yml", "README.md", "package.json", ".gitignore"], 0, "Each YAML file there is a workflow."),
      mc("Continuous deployment adds…", ["manual release notes", "automatic release of changes that pass the pipeline", "a second code review", "nothing"], 1, "A passing pipeline ends in a deployment."),
    ],
    learn: ["What a pipeline is: build, test, deploy", "Write a workflow that runs tests on every push", "Add an automated deployment step"],
    proof: "Add a GitHub Actions workflow to one of your repositories that runs its tests on every push, and show a passing run." },
];

export const SKILL_BY_ID = Object.fromEntries(SKILLS.map((s) => [s.id, s]));

// Starting points for step 1.
export const SAMPLE_JOBS = {
  "AI Engineer": `AI Engineer

We are building LLM-powered products for customer support.

Requirements
- Strong Python and experience building REST APIs with FastAPI
- Hands-on work with LLMs and prompt engineering
- Experience with RAG pipelines, embeddings and vector databases
- Building AI agents with tool calling
- Model evaluation: test sets, rubrics and benchmarks
- Git, Docker and writing tests

Nice to have
- React for internal dashboards
- Cloud deployment on AWS
- CI/CD with GitHub Actions`,
  "Machine Learning Engineer": `Machine Learning Engineer

Requirements
- Python, NumPy, Pandas and scikit-learn
- Solid machine learning fundamentals and statistics
- Deep learning with PyTorch or TensorFlow
- SQL for data extraction
- Model evaluation and experiment tracking
- Git and Docker

Preferred
- Computer vision or NLP project experience
- Cloud (AWS or GCP) and CI/CD`,
  "Data Analyst": `Data Analyst

Requirements
- SQL and Excel
- Python with Pandas for data analysis
- Data visualisation and dashboards (Power BI or Tableau)
- Statistics and A/B testing
- Clear written communication of findings

Good to have
- Machine learning basics
- Git`,
  "Full-Stack Developer": `Full-Stack Developer

Requirements
- JavaScript, HTML and CSS
- React on the frontend
- Node.js and Express, building REST APIs
- MongoDB or SQL databases
- Git, testing and CI/CD

Nice to have
- Docker and cloud deployment
- Data structures and algorithms`,
  "Backend Developer (Python)": `Backend Developer (Python)

Requirements
- Python and FastAPI or Flask
- REST API design
- SQL (PostgreSQL)
- Testing with pytest
- Docker, Linux and Git

Bonus
- Cloud (AWS), CI/CD
- Experience integrating LLMs`,
};
