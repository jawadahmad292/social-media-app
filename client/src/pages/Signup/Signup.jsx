import styles from "./Signup.module.css";
import { Formik, Form, Field, ErrorMessage } from "formik";
import * as Yup from "yup";
import API from "../../api/axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";


export default function Signup() {
  const navigate = useNavigate();

  const initialValues = {
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  };
 
  const schema = Yup.object({
    username: Yup.string().min(3).max(30).required("Required"),

    email: Yup.string().email("Invalid Email").required("Required"),

    password: Yup.string()
      .min(8, "Min 8 chars")
      .matches(/[A-Z]/, "One uppercase")
      .matches(/[a-z]/, "One lowercase")
      .matches(/[0-9]/, "One number")
      .matches(/[!@#$%^&*]/, "One special char")
      .required(),

    confirmPassword: Yup.string()
      .oneOf([Yup.ref("password")], "Passwords not match")
      .required(),
  });

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      await API.post("/signup", {
        name: values.username,
        email: values.email,
        password: values.password,
      });

      toast.success("Signup Successful");

      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || "Signup Failed");
    }

    setSubmitting(false);
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1>Create Account</h1>

        <Formik
          initialValues={initialValues}
          validationSchema={schema}
          onSubmit={handleSubmit}
        >
          {({ isSubmitting }) => (
            <Form>
              <Field
                name="username"
                placeholder="Username"
                className={styles.input}
              />

              <ErrorMessage
                name="username"
                component="p"
                className={styles.error}
              />

              <Field
                name="email"
                placeholder="Email"
                className={styles.input}
              />

              <ErrorMessage
                name="email"
                component="p"
                className={styles.error}
              />

              <Field
                type="password"
                name="password"
                placeholder="Password"
                className={styles.input}
              />

              <ErrorMessage
                name="password"
                component="p"
                className={styles.error}
              />

              <Field
                type="password"
                name="confirmPassword"
                placeholder="Confirm Password"
                className={styles.input}
              />

              <ErrorMessage
                name="confirmPassword"
                component="p"
                className={styles.error}
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className={styles.btn}
              >
                {isSubmitting ? "Loading..." : "Sign Up"}
              </button>

              <p>
                Already have account?
                <span
                  onClick={() => navigate("/login")}
                  className={styles.link}
                >
                  Login
                </span>
              </p>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
}
