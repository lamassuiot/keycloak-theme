import { Button } from "@/components/ui/button";
import { FieldError } from "@/components/ui/field";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useI18n } from "@/login/i18n";
import { useKcContext } from "@/login/KcContext";
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp";
import { Smartphone } from "lucide-react";
import { kcSanitize } from "keycloakify/lib/kcSanitize";
import { useState } from "react";
import { assert } from "tsafe/assert";
import { Template } from "../../components/Template";

const slotClassName =
    "h-14 min-w-0 flex-1 rounded-lg border bg-background text-2xl font-semibold tabular-nums first:rounded-lg last:rounded-lg";

export function Page() {
    const { kcContext } = useKcContext();

    assert(kcContext.pageId === "login-otp.ftl");

    const { msg, msgStr } = useI18n();

    const [isSubmitting, setIsSubmitting] = useState(false);

    const hasError = kcContext.messagesPerField.existsError("totp");
    return (
        <Template displayMessage={!hasError} headerNode={msg("doLogIn")}>
            <form
                id="kc-otp-login-form"
                className="space-y-6"
                action={kcContext.url.loginAction}
                onSubmit={() => {
                    setIsSubmitting(true);
                    return true;
                }}
                method="post"
            >
                {kcContext.otpLogin.userOtpCredentials.length > 1 && (
                    <RadioGroup
                        name="selectedCredentialId"
                        defaultValue={kcContext.otpLogin.selectedCredentialId}
                        className="gap-2"
                    >
                        {kcContext.otpLogin.userOtpCredentials.map(
                            (otpCredential, index) => (
                                <Label
                                    key={otpCredential.id}
                                    htmlFor={`kc-otp-credential-${index}`}
                                    className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 font-normal transition-colors hover:bg-muted/60 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-primary/5"
                                >
                                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                                        <Smartphone
                                            className="size-4"
                                            aria-hidden="true"
                                        />
                                    </span>
                                    <span className="flex-1 truncate text-sm font-medium">
                                        {otpCredential.userLabel}
                                    </span>
                                    <RadioGroupItem
                                        value={otpCredential.id}
                                        id={`kc-otp-credential-${index}`}
                                    />
                                </Label>
                            )
                        )}
                    </RadioGroup>
                )}

                <div className="space-y-2">
                    <Label htmlFor="otp" className="block text-sm font-medium">
                        {msg("loginOtpOneTime")}
                    </Label>
                    <InputOTP
                        id="otp"
                        maxLength={6}
                        pattern={REGEXP_ONLY_DIGITS_AND_CHARS}
                        name="otp"
                        autoFocus
                        aria-invalid={hasError}
                        aria-describedby={hasError ? "input-error-otp-code" : undefined}
                        containerClassName="w-full gap-5"
                    >
                        <InputOTPGroup className="flex-1 gap-2">
                            <InputOTPSlot
                                index={0}
                                aria-invalid={hasError}
                                className={slotClassName}
                            />
                            <InputOTPSlot
                                index={1}
                                aria-invalid={hasError}
                                className={slotClassName}
                            />
                            <InputOTPSlot
                                index={2}
                                aria-invalid={hasError}
                                className={slotClassName}
                            />
                        </InputOTPGroup>
                        <InputOTPGroup className="flex-1 gap-2">
                            <InputOTPSlot
                                index={3}
                                aria-invalid={hasError}
                                className={slotClassName}
                            />
                            <InputOTPSlot
                                index={4}
                                aria-invalid={hasError}
                                className={slotClassName}
                            />
                            <InputOTPSlot
                                index={5}
                                aria-invalid={hasError}
                                className={slotClassName}
                            />
                        </InputOTPGroup>
                    </InputOTP>
                    {hasError && (
                        <FieldError id="input-error-otp-code">
                            <span
                                dangerouslySetInnerHTML={{
                                    __html: kcSanitize(
                                        kcContext.messagesPerField.get("totp")
                                    )
                                }}
                            />
                        </FieldError>
                    )}
                </div>

                <Button
                    className="h-11 w-full"
                    name="login"
                    id="kc-login"
                    type="submit"
                    disabled={isSubmitting}
                >
                    {msgStr("doLogIn")}
                </Button>
            </form>
        </Template>
    );
}
