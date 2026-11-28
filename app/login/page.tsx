"use client";
import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader } from "@/components/ui/card";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldGroup,
	FieldLabel,
	FieldLegend,
	FieldSet,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useRouter } from "next/navigation";

import { ChangeEvent, SubmitEvent, useState } from "react";
import { userLogin } from "../actions";

type LoginErrors = {
	username: string;
	password: string;
};

export default function Login() {
	const [errors, setErrors] = useState<LoginErrors>({ username: "", password: "" });
	const [loading, setLoading] = useState(false);
	const router = useRouter();

	function handleUsername(e: ChangeEvent<HTMLInputElement>) {
		if (!e.target.value) {
			setErrors((prev) => ({ ...prev, username: "Invalid username" }));
		} else {
			setErrors((prev) => ({ ...prev, username: "" }));
		}
	}

	function handlePassword(e: ChangeEvent<HTMLInputElement>) {
		if (!e.target.value) {
			setErrors((prev) => ({ ...prev, password: "Invalid password" }));
		} else {
			setErrors((prev) => ({ ...prev, password: "" }));
		}
	}

	async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
		e.preventDefault();
		const fields = new FormData(e.currentTarget);
		const username = fields.get("username")?.toString() ?? "";
		const password = fields.get("password")?.toString() ?? "";
		const nextErrors = {
			username: username ? "" : "Invalid username",
			password: password ? "" : "Invalid password",
		};

		setErrors(nextErrors);
		if (nextErrors.username || nextErrors.password) return;

		await userLogin(username, password);

		setLoading(true);
		router.push("/dashboard");
		setLoading(false);
	}
	return (
		<form
			method="post"
			onSubmit={handleSubmit}
			className="flex flex-col h-dvh items-center justify-center"
		>
			<Card className="w-full max-w-5xl">
				<CardHeader>
					<CardAction>
						<Button onClick={() => router.push("/")}>Inicio</Button>
					</CardAction>
				</CardHeader>
				<CardContent>
					<FieldSet>
						<FieldLegend>Login</FieldLegend>
						<FieldDescription>Entre su username y poassword</FieldDescription>
						<FieldGroup>
							<Field>
								<FieldLabel htmlFor="username">Username</FieldLabel>
								<Input
									id="username"
									name="username"
									autoComplete="username"
									placeholder="Username"
									onChange={handleUsername}
									aria-invalid={Boolean(errors.username)}
								/>
								<FieldError>{errors.username}</FieldError>
							</Field>
							<Field>
								<FieldLabel htmlFor="password">Password</FieldLabel>
								<Input
									id="password"
									name="password"
									type="password"
									autoComplete="current-password"
									placeholder="Password"
									onChange={handlePassword}
									aria-invalid={Boolean(errors.password)}
								/>
								<FieldError>{errors.password}</FieldError>
							</Field>
							<Button
								disabled={loading}
								type="submit"
							>
								{loading ? <Spinner /> : "Login"}
							</Button>
						</FieldGroup>
					</FieldSet>
				</CardContent>
			</Card>
		</form>
	);
}
